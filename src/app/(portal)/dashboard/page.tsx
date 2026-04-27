import { auth } from "@/auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { getDashboardStats, getRecentApplications } from "@/lib/dashboard-data";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) return null;

  const stats = await getDashboardStats(session.user);
  const recent = await getRecentApplications(session.user);

  const cards = [
    { label: "Open jobs", value: stats.jobs, href: "/jobs" },
    { label: "Candidates", value: stats.candidates, href: "/applicants" },
    { label: "Applications", value: stats.applications, href: "/applicants" },
    { label: "Shortlisted", value: stats.shortlisted, href: "/shortlist" },
    { label: "WhatsApp msgs", value: stats.messages, href: "/whatsapp" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back{session.user.name ? `, ${session.user.name}` : ""}.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map((c) => (
          <Card key={c.label}>
            <CardHeader className="pb-2">
              <CardDescription>{c.label}</CardDescription>
              <CardTitle className="text-3xl tabular-nums">{c.value}</CardTitle>
            </CardHeader>
            <CardContent>
              <Button variant="link" className="h-auto p-0" asChild>
                <Link href={c.href}>View</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent applications</CardTitle>
          <CardDescription>Latest inbound matches across your workspace.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Candidate</TableHead>
                <TableHead>Job</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">AI score</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recent.map((a) => (
                <TableRow key={a.id}>
                  <TableCell>
                    <Link
                      href={`/candidates/${a.candidate.id}`}
                      className="font-medium text-primary hover:underline"
                    >
                      {a.candidate.fullName}
                    </Link>
                    <div className="text-xs text-muted-foreground">
                      {a.candidate.city ?? "—"}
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
          {recent.length === 0 && (
            <p className="text-sm text-muted-foreground">No applications yet.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
