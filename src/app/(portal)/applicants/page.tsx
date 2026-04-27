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
import { ApplicantsFilters } from "@/components/applicants/applicants-filters";
import type { ApplicationStatus } from "@prisma/client";

type Search = {
  jobId?: string;
  status?: ApplicationStatus;
  minScore?: string;
  city?: string;
};

export default async function ApplicantsPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const session = await auth();
  if (!session?.user) return null;
  const sp = await searchParams;

  const companyWhere = companyIdFilter(session.user);
  const jobs = await prisma.job.findMany({
    where: companyWhere,
    select: { id: true, title: true },
    orderBy: { title: "asc" },
  });

  const minScore = sp.minScore ? Number(sp.minScore) : undefined;
  const candidateWhere = {
    ...companyWhere,
    ...(sp.city
      ? { city: { contains: sp.city, mode: "insensitive" as const } }
      : {}),
  };

  const applications = await prisma.candidateApplication.findMany({
    where: {
      candidate: candidateWhere,
      ...(sp.jobId ? { jobId: sp.jobId } : {}),
      ...(sp.status ? { status: sp.status } : {}),
      ...(minScore != null && !Number.isNaN(minScore)
        ? { aiScore: { gte: minScore } }
        : {}),
    },
    orderBy: { appliedAt: "desc" },
    include: {
      candidate: {
        select: {
          id: true,
          fullName: true,
          city: true,
          yearsExperience: true,
          expectedSalary: true,
        },
      },
      job: { select: { id: true, title: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Applicants</h1>
          <p className="text-muted-foreground">
            Filter by job, pipeline stage, location, and AI score.
          </p>
        </div>
        <Button asChild>
          <Link href="/applicants/upload">Upload resumes</Link>
        </Button>
      </div>

      <ApplicantsFilters jobs={jobs} />

      <div className="rounded-xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Candidate</TableHead>
              <TableHead>Job</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">AI</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {applications.map((a) => (
              <TableRow key={a.id}>
                <TableCell>
                  <Link
                    href={`/candidates/${a.candidate.id}?jobId=${a.job.id}`}
                    className="font-medium text-primary hover:underline"
                  >
                    {a.candidate.fullName}
                  </Link>
                  <div className="text-xs text-muted-foreground">
                    {a.candidate.city ?? "—"}
                    {a.candidate.yearsExperience != null
                      ? ` · ${a.candidate.yearsExperience} yrs`
                      : ""}
                  </div>
                </TableCell>
                <TableCell>{a.job.title}</TableCell>
                <TableCell>
                  <Badge variant="secondary">{a.status.replace("_", " ")}</Badge>
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {a.aiScore != null ? `${Math.round(a.aiScore)}%` : "—"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {applications.length === 0 && (
          <p className="p-6 text-sm text-muted-foreground">No applicants match.</p>
        )}
      </div>
    </div>
  );
}
