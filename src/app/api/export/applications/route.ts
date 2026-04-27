import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { companyIdFilter } from "@/lib/company-scope";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(req.url);
  const format = url.searchParams.get("format") ?? "csv";

  const candidateWhere = companyIdFilter(session.user);
  const rows = await prisma.candidateApplication.findMany({
    where: {
      candidate: candidateWhere,
      status: "SHORTLISTED",
    },
    include: {
      candidate: true,
      job: true,
    },
    orderBy: { appliedAt: "desc" },
  });

  if (format === "pdf") {
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"/><title>Shortlist</title>
    <style>body{font-family:sans-serif;padding:24px;} table{border-collapse:collapse;width:100%;} th,td{border:1px solid #ccc;padding:8px;text-align:left;}</style></head><body>
    <h1>Shortlisted candidates</h1>
    <table><thead><tr><th>Name</th><th>Email</th><th>Job</th><th>AI</th></tr></thead><tbody>
    ${rows
      .map(
        (r) =>
          `<tr><td>${escapeHtml(r.candidate.fullName)}</td><td>${escapeHtml(r.candidate.email ?? "")}</td><td>${escapeHtml(r.job.title)}</td><td>${r.aiScore != null ? Math.round(r.aiScore) : "—"}</td></tr>`
      )
      .join("")}
    </tbody></table>
    <p style="margin-top:24px;color:#666;font-size:12px;">Print this page to PDF from your browser.</p>
    </body></html>`;
    return new NextResponse(html, {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
      },
    });
  }

  const header = [
    "candidate_name",
    "email",
    "phone",
    "city",
    "job_title",
    "ai_score",
    "status",
  ];
  const lines = [
    header.join(","),
    ...rows.map((r) =>
      [
        csv(r.candidate.fullName),
        csv(r.candidate.email ?? ""),
        csv(r.candidate.phone ?? ""),
        csv(r.candidate.city ?? ""),
        csv(r.job.title),
        r.aiScore != null ? Math.round(r.aiScore) : "",
        r.status,
      ].join(",")
    ),
  ];

  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="shortlist.csv"',
    },
  });
}

function csv(s: string) {
  const t = s.replace(/"/g, '""');
  return `"${t}"`;
}

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
