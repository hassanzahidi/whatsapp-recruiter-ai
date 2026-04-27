import { prisma } from "@/lib/prisma";
import type { UserRole } from "@prisma/client";

type SessionUser = { role: UserRole; companyId: string | null };

export async function getDashboardStats(user: SessionUser) {
  const companyFilter =
    user.role === "SUPER_ADMIN"
      ? {}
      : user.companyId
        ? { companyId: user.companyId }
        : { companyId: "___none___" };

  const [jobs, candidates, applications, shortlisted, messages] =
    await Promise.all([
      prisma.job.count({ where: companyFilter }),
      prisma.candidate.count({ where: companyFilter }),
      prisma.candidateApplication.count({
        where: { candidate: companyFilter },
      }),
      prisma.candidateApplication.count({
        where: {
          candidate: companyFilter,
          status: "SHORTLISTED",
        },
      }),
      prisma.whatsAppMessage.count({ where: companyFilter }),
    ]);

  return {
    jobs,
    candidates,
    applications,
    shortlisted,
    messages,
  };
}

export async function getRecentApplications(user: SessionUser, limit = 8) {
  const where =
    user.role === "SUPER_ADMIN"
      ? {}
      : user.companyId
        ? { candidate: { companyId: user.companyId } }
        : { candidate: { companyId: "___none___" } };

  return prisma.candidateApplication.findMany({
    where,
    take: limit,
    orderBy: { appliedAt: "desc" },
    include: {
      candidate: { select: { id: true, fullName: true, city: true } },
      job: { select: { id: true, title: true } },
    },
  });
}
