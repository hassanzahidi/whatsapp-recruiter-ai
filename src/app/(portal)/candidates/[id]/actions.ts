"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { matchCandidateToJob } from "@/lib/ai/job-matcher";
import { revalidatePath } from "next/cache";
import type { ApplicationStatus } from "@prisma/client";

async function assertCandidateAccess(candidateId: string) {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");
  const c = await prisma.candidate.findUnique({ where: { id: candidateId } });
  if (!c) throw new Error("Not found");
  if (
    session.user.role !== "SUPER_ADMIN" &&
    c.companyId !== session.user.companyId
  ) {
    throw new Error("Forbidden");
  }
  return { session, candidate: c };
}

export async function updateApplicationStatus(
  applicationId: string,
  status: ApplicationStatus
) {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");

  const app = await prisma.candidateApplication.findUnique({
    where: { id: applicationId },
    include: { candidate: true },
  });
  if (!app) throw new Error("Not found");
  if (
    session.user.role !== "SUPER_ADMIN" &&
    app.candidate.companyId !== session.user.companyId
  ) {
    throw new Error("Forbidden");
  }

  await prisma.candidateApplication.update({
    where: { id: applicationId },
    data: { status },
  });
  revalidatePath(`/candidates/${app.candidateId}`);
}

export async function recomputeAiMatch(applicationId: string) {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");

  const app = await prisma.candidateApplication.findUnique({
    where: { id: applicationId },
    include: {
      job: true,
      candidate: { include: { skills: true } },
    },
  });
  if (!app) throw new Error("Not found");
  if (
    session.user.role !== "SUPER_ADMIN" &&
    app.candidate.companyId !== session.user.companyId
  ) {
    throw new Error("Forbidden");
  }

  const result = await matchCandidateToJob(
    {
      title: app.job.title,
      description: app.job.description,
      requiredSkills: app.job.requiredSkills,
    },
    {
      skills: app.candidate.skills,
      summary: app.candidate.summary,
    }
  );

  await prisma.candidateApplication.update({
    where: { id: applicationId },
    data: {
      aiScore: result.score,
      aiSummary: result.summary,
      strengths: result.strengths,
      missingSkills: result.missingSkills,
      fitExplanation: result.fitExplanation,
    },
  });
  revalidatePath(`/candidates/${app.candidateId}`);
}

export async function addNote(candidateId: string, body: string) {
  const { session } = await assertCandidateAccess(candidateId);
  await prisma.note.create({
    data: {
      candidateId,
      authorId: session.user.id,
      body,
    },
  });
  revalidatePath(`/candidates/${candidateId}`);
}
