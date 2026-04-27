"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

function requireCompanyId(companyId: string | null) {
  if (!companyId) {
    throw new Error("No company assigned.");
  }
  return companyId;
}

export async function createJob(formData: FormData) {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");

  let companyId: string;
  if (session.user.role === "SUPER_ADMIN") {
    const cid = formData.get("companyId");
    if (!cid || typeof cid !== "string") {
      throw new Error("Company is required.");
    }
    companyId = cid;
  } else {
    companyId = requireCompanyId(session.user.companyId);
  }

  const title = String(formData.get("title") ?? "");
  const description = String(formData.get("description") ?? "");
  const requiredSkills = String(formData.get("requiredSkills") ?? "")
    .split(/[,;\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
  const location = String(formData.get("location") ?? "") || null;
  const remote = formData.get("remote") === "on";
  const salaryMin = formData.get("salaryMin")
    ? Number(formData.get("salaryMin"))
    : null;
  const salaryMax = formData.get("salaryMax")
    ? Number(formData.get("salaryMax"))
    : null;
  const experienceMin = formData.get("experienceMin")
    ? Number(formData.get("experienceMin"))
    : null;
  const experienceMax = formData.get("experienceMax")
    ? Number(formData.get("experienceMax"))
    : null;
  const status = String(formData.get("status") ?? "open");

  await prisma.job.create({
    data: {
      companyId,
      title,
      description,
      requiredSkills,
      location,
      remote,
      salaryMin,
      salaryMax,
      experienceMin,
      experienceMax,
      status,
    },
  });
  revalidatePath("/jobs");
  redirect("/jobs");
}

export async function updateJob(jobId: string, formData: FormData) {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");

  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job) throw new Error("Not found");
  if (
    session.user.role !== "SUPER_ADMIN" &&
    job.companyId !== session.user.companyId
  ) {
    throw new Error("Forbidden");
  }

  const title = String(formData.get("title") ?? "");
  const description = String(formData.get("description") ?? "");
  const requiredSkills = String(formData.get("requiredSkills") ?? "")
    .split(/[,;\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
  const location = String(formData.get("location") ?? "") || null;
  const remote = formData.get("remote") === "on";
  const salaryMin = formData.get("salaryMin")
    ? Number(formData.get("salaryMin"))
    : null;
  const salaryMax = formData.get("salaryMax")
    ? Number(formData.get("salaryMax"))
    : null;
  const experienceMin = formData.get("experienceMin")
    ? Number(formData.get("experienceMin"))
    : null;
  const experienceMax = formData.get("experienceMax")
    ? Number(formData.get("experienceMax"))
    : null;
  const status = String(formData.get("status") ?? "open");

  await prisma.job.update({
    where: { id: jobId },
    data: {
      title,
      description,
      requiredSkills,
      location,
      remote,
      salaryMin,
      salaryMax,
      experienceMin,
      experienceMax,
      status,
    },
  });
  revalidatePath("/jobs");
  revalidatePath(`/jobs/${jobId}/edit`);
}
