import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { companyIdFilter } from "@/lib/company-scope";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FunnelChart } from "@/components/analytics/funnel-chart";
import type { ApplicationStatus } from "@prisma/client";

const stages: ApplicationStatus[] = [
  "NEW",
  "UNDER_REVIEW",
  "SHORTLISTED",
  "INTERVIEW",
  "REJECTED",
  "HIRED",
];

export default async function AnalyticsPage() {
  const session = await auth();
  if (!session?.user) return null;

  const candidateWhere = companyIdFilter(session.user);

  const grouped = await prisma.candidateApplication.groupBy({
    by: ["status"],
    where: { candidate: candidateWhere },
    _count: { _all: true },
  });

  const map = Object.fromEntries(
    grouped.map((g) => [g.status, g._count._all])
  ) as Record<ApplicationStatus, number>;

  const chartData = stages.map((s) => ({
    stage: s.replace("_", " "),
    count: map[s] ?? 0,
  }));

  const avgScore = await prisma.candidateApplication.aggregate({
    where: {
      candidate: candidateWhere,
      aiScore: { not: null },
    },
    _avg: { aiScore: true },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
        <p className="text-muted-foreground">
          Pipeline distribution and AI score averages.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardDescription>Avg AI score</CardDescription>
            <CardTitle className="text-3xl tabular-nums">
              {avgScore._avg.aiScore != null
                ? `${Math.round(avgScore._avg.aiScore)}%`
                : "—"}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Pipeline funnel</CardTitle>
            <CardDescription>Applications by status</CardDescription>
          </CardHeader>
          <CardContent>
            <FunnelChart data={chartData} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
