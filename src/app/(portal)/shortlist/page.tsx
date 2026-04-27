import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { companyIdFilter } from "@/lib/company-scope";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export default async function ShortlistPage() {
  const session = await auth();
  if (!session?.user) return null;

  const where = {
    candidate: companyIdFilter(session.user),
    status: "SHORTLISTED" as const,
  };

  const rows = await prisma.candidateApplication.findMany({
    where,
    orderBy: { appliedAt: "desc" },
    include: {
      candidate: {
        select: {
          id: true,
          fullName: true,
          city: true,
          expectedSalary: true,
        },
      },
      job: { select: { title: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Shortlist</h1>
          <p className="text-muted-foreground">
            Candidates marked shortlisted for active jobs.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" asChild>
            <a href="/api/export/applications">Export CSV</a>
          </Button>
          <Button variant="outline" asChild>
            <a href="/api/export/applications?format=pdf" target="_blank" rel="noreferrer">
              Export PDF (print)
            </a>
          </Button>
        </div>
      </div>

      <div className="rounded-xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Candidate</TableHead>
              <TableHead>Job</TableHead>
              <TableHead>Expected salary</TableHead>
              <TableHead className="text-right">AI</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.id}>
                <TableCell>
                  <Link
                    href={`/candidates/${r.candidate.id}?jobId=${r.jobId}`}
                    className="font-medium text-primary hover:underline"
                  >
                    {r.candidate.fullName}
                  </Link>
                  <div className="text-xs text-muted-foreground">
                    {r.candidate.city ?? "—"}
                  </div>
                </TableCell>
                <TableCell>{r.job.title}</TableCell>
                <TableCell className="tabular-nums">
                  {r.candidate.expectedSalary != null
                    ? `$${r.candidate.expectedSalary.toLocaleString()}`
                    : "—"}
                </TableCell>
                <TableCell className="text-right">
                  {r.aiScore != null ? (
                    <Badge variant="success">{Math.round(r.aiScore)}%</Badge>
                  ) : (
                    "—"
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {rows.length === 0 && (
          <p className="p-6 text-sm text-muted-foreground">Shortlist is empty.</p>
        )}
      </div>
    </div>
  );
}
