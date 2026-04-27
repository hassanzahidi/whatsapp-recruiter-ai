import { auth } from "@/auth";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

/**
 * Placeholder: stream file to S3 / Vercel Blob / local disk and return URL.
 * Wire multipart parsing (e.g. busboy) in production.
 */
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await req.formData();
  const mode = String(formData.get("mode") ?? "single");
  const companyId = await resolveCompanyId(formData, session.user);
  if (!companyId) {
    return NextResponse.json(
      { error: "No company context available for upload." },
      { status: 400 }
    );
  }

  const uploadDir = path.join(process.cwd(), "public", "uploads", "resumes");
  await mkdir(uploadDir, { recursive: true });

  if (mode === "bulk") {
    const files = formData
      .getAll("resumes")
      .filter((v): v is File => v instanceof File && v.size > 0);
    if (!files.length) {
      return NextResponse.json({ error: "No files uploaded." }, { status: 400 });
    }
    const jobId = parseString(formData.get("jobId"));
    const created: string[] = [];
    for (const file of files) {
      const record = await createCandidateWithResume({
        companyId,
        file,
        uploadDir,
        fullName: humanizeFileName(file.name),
        email: undefined,
        phone: undefined,
        city: undefined,
      });
      if (jobId) {
        await createApplicationIfJobExists(record.candidateId, jobId);
      }
      created.push(record.candidateId);
    }
    return NextResponse.json({
      ok: true,
      mode: "bulk",
      uploaded: files.length,
      candidatesCreated: created.length,
    });
  }

  const resume = formData.get("resume");
  if (!(resume instanceof File) || resume.size === 0) {
    return NextResponse.json({ error: "Resume file is required." }, { status: 400 });
  }
  const fullName = String(formData.get("fullName") ?? "").trim();
  if (!fullName) {
    return NextResponse.json({ error: "Candidate name is required." }, { status: 400 });
  }
  const email = parseString(formData.get("email"));
  const phone = parseString(formData.get("phone"));
  const city = parseString(formData.get("city"));
  const jobId = parseString(formData.get("jobId"));

  const created = await createCandidateWithResume({
    companyId,
    file: resume,
    uploadDir,
    fullName,
    email,
    phone,
    city,
  });
  if (jobId) {
    await createApplicationIfJobExists(created.candidateId, jobId);
  }

  return NextResponse.json({
    ok: true,
    mode: "single",
    candidateId: created.candidateId,
    resumeId: created.resumeId,
  });
}

async function resolveCompanyId(
  formData: FormData,
  user: { role: "SUPER_ADMIN" | "COMPANY_ADMIN" | "RECRUITER"; companyId: string | null }
) {
  if (user.role === "SUPER_ADMIN") {
    const cid = parseString(formData.get("companyId"));
    if (cid) return cid;
    const fallback = await prisma.company.findFirst({
      orderBy: { createdAt: "asc" },
      select: { id: true },
    });
    return fallback?.id ?? null;
  }
  return user.companyId;
}

async function createCandidateWithResume(args: {
  companyId: string;
  file: File;
  uploadDir: string;
  fullName: string;
  email?: string;
  phone?: string;
  city?: string;
}) {
  const ext = path.extname(args.file.name) || ".bin";
  const base = sanitizeFileName(path.basename(args.file.name, ext));
  const fileName = `${Date.now()}-${randomUUID()}-${base}${ext}`;
  const abs = path.join(args.uploadDir, fileName);
  const storageUrl = `/uploads/resumes/${fileName}`;
  const bytes = Buffer.from(await args.file.arrayBuffer());
  await writeFile(abs, bytes);

  const candidate = await prisma.candidate.create({
    data: {
      companyId: args.companyId,
      fullName: args.fullName,
      email: args.email,
      phone: args.phone,
      city: args.city,
    },
  });

  const resume = await prisma.resume.create({
    data: {
      candidateId: candidate.id,
      fileName: args.file.name,
      mimeType: args.file.type || null,
      storageUrl,
    },
  });

  return { candidateId: candidate.id, resumeId: resume.id };
}

async function createApplicationIfJobExists(candidateId: string, jobId: string) {
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    select: { id: true },
  });
  if (!job) return;
  await prisma.candidateApplication.upsert({
    where: { candidateId_jobId: { candidateId, jobId } },
    update: {},
    create: {
      candidateId,
      jobId,
      source: "manual_upload",
      status: "NEW",
    },
  });
}

function sanitizeFileName(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9-_]+/g, "-").replace(/-+/g, "-");
}

function parseString(v: FormDataEntryValue | null) {
  if (typeof v !== "string") return undefined;
  const s = v.trim();
  return s.length ? s : undefined;
}

function humanizeFileName(name: string) {
  return path
    .basename(name, path.extname(name))
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase()) || "Uploaded Candidate";
}
