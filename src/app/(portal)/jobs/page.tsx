import { auth } from "@/auth";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { companyIdFilter } from "@/lib/company-scope";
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

export default async function JobsPage() {
  const session = await auth();
  if (!session?.user) return null;

  const where = companyIdFilter(session.user);
  const jobs = await prisma.job.findMany({
    where,
    orderBy: { updatedAt: "desc" },
    include: {
      _count: { select: { applications: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Jobs</h1>
          <p className="text-muted-foreground">
            Create roles with skills and compensation for AI matching.
          </p>
        </div>
        <Button asChild>
          <Link href="/jobs/new">Create job</Link>
        </Button>
      </div>

      <div className="rounded-xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Salary</TableHead>
              <TableHead>Applications</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {jobs.map((j) => (
              <TableRow key={j.id}>
                <TableCell>
                  <Link
                    href={`/jobs/${j.id}/edit`}
                    className="font-medium text-primary hover:underline"
                  >
                    {j.title}
                  </Link>
                </TableCell>
                <TableCell>
                  {j.remote ? "Remote" : j.location ?? "—"}
                </TableCell>
                <TableCell className="tabular-nums text-sm">
                  {j.salaryMin != null && j.salaryMax != null
                    ? `${j.currency} ${j.salaryMin.toLocaleString()}–${j.salaryMax.toLocaleString()}`
                    : "—"}
                </TableCell>
                <TableCell>{j._count.applications}</TableCell>
                <TableCell>
                  <Badge variant="outline">{j.status}</Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {jobs.length === 0 && (
          <p className="p-6 text-sm text-muted-foreground">No jobs yet.</p>
        )}
      </div>
    </div>
  );
}
