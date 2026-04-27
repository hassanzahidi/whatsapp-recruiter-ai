import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CandidateActions } from "@/components/candidates/candidate-actions";
import Link from "next/link";
import { Button } from "@/components/ui/button";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ jobId?: string }>;
};

export default async function CandidatePage({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = await searchParams;
  const session = await auth();
  if (!session?.user) redirect("/login");

  const candidate = await prisma.candidate.findUnique({
    where: { id },
    include: {
      skills: true,
      experiences: true,
      educations: true,
      resumes: true,
      notes: { include: { author: { select: { name: true } } }, orderBy: { createdAt: "desc" } },
      applications: {
        include: { job: true },
        orderBy: { appliedAt: "desc" },
      },
    },
  });

  if (!candidate) notFound();
  if (
    session.user.role !== "SUPER_ADMIN" &&
    candidate.companyId !== session.user.companyId
  ) {
    redirect("/applicants");
  }

  const application =
    candidate.applications.find((a) => a.jobId === sp.jobId) ??
    candidate.applications[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{candidate.fullName}</h1>
          <p className="text-muted-foreground">
            {[candidate.city, candidate.country].filter(Boolean).join(", ") || "—"}
            {candidate.yearsExperience != null
              ? ` · ${candidate.yearsExperience} yrs exp`
              : ""}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {candidate.email && (
              <Badge variant="outline">{candidate.email}</Badge>
            )}
            {candidate.phone && (
              <Badge variant="outline">{candidate.phone}</Badge>
            )}
          </div>
        </div>
        <Button variant="outline" asChild>
          <Link href="/applicants">Back to applicants</Link>
        </Button>
      </div>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="ai">AI match</TabsTrigger>
          <TabsTrigger value="resume">Resume</TabsTrigger>
          <TabsTrigger value="notes">Notes</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="space-y-4">
          <CandidateActions
            applicationId={application?.id}
            candidateId={candidate.id}
            applications={candidate.applications.map((a) => ({
              id: a.id,
              jobTitle: a.job.title,
              status: a.status,
            }))}
            showNoteForm
          />
          <Card>
            <CardHeader>
              <CardTitle>Summary</CardTitle>
              <CardDescription>Parsed / profile headline</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p className="font-medium">{candidate.headline ?? "—"}</p>
              <p className="text-muted-foreground">{candidate.summary ?? "—"}</p>
            </CardContent>
          </Card>
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Skills</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {candidate.skills.map((s) => (
                  <Badge key={s.id} variant="secondary">
                    {s.name}
                  </Badge>
                ))}
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Applications</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                {candidate.applications.map((a) => (
                  <div key={a.id} className="flex justify-between gap-2">
                    <Link
                      href={`/candidates/${id}?jobId=${a.jobId}`}
                      className="text-primary hover:underline"
                    >
                      {a.job.title}
                    </Link>
                    <Badge variant="outline">{a.status.replace("_", " ")}</Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="ai" className="space-y-4">
          {application ? (
            <>
              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>Match: {application.job.title}</CardTitle>
                    <CardDescription>
                      Placeholder scorer — plug in your LLM / embeddings.
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-4">
                    <span className="text-3xl font-bold tabular-nums">
                      {application.aiScore != null
                        ? `${Math.round(application.aiScore)}`
                        : "—"}
                    </span>
                    <span className="text-muted-foreground">/ 100</span>
                  </div>
                  {application.aiScore != null && (
                    <Progress value={application.aiScore} className="h-2" />
                  )}
                  <Separator />
                  <div>
                    <p className="text-sm font-medium">Recruiter summary</p>
                    <p className="text-sm text-muted-foreground">
                      {application.aiSummary ?? "—"}
                    </p>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <p className="text-sm font-medium">Strengths</p>
                      <ul className="mt-1 list-inside list-disc text-sm text-muted-foreground">
                        {application.strengths.map((s) => (
                          <li key={s}>{s}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-sm font-medium">Missing skills</p>
                      <ul className="mt-1 list-inside list-disc text-sm text-muted-foreground">
                        {application.missingSkills.length
                          ? application.missingSkills.map((s) => (
                              <li key={s}>{s}</li>
                            ))
                          : "—"}
                      </ul>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Fit explanation</p>
                    <p className="text-sm text-muted-foreground">
                      {application.fitExplanation ?? "—"}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">No application on file.</p>
          )}
        </TabsContent>

        <TabsContent value="resume">
          <Card>
            <CardHeader>
              <CardTitle>Resume files</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              {candidate.resumes.map((r) => (
                <div key={r.id} className="rounded-lg border p-4">
                  <p className="font-medium">{r.fileName}</p>
                  <p className="text-xs text-muted-foreground">{r.storageUrl}</p>
                  <pre className="mt-2 max-h-48 overflow-auto rounded bg-muted p-3 text-xs">
                    {r.rawText ?? "No raw text stored."}
                  </pre>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notes" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Activity</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {candidate.notes.map((n) => (
                <div key={n.id} className="rounded-lg border p-3">
                  <p className="text-xs text-muted-foreground">
                    {n.author.name ?? "User"} ·{" "}
                    {n.createdAt.toLocaleString()}
                  </p>
                  <p className="mt-1 whitespace-pre-wrap">{n.body}</p>
                </div>
              ))}
              {candidate.notes.length === 0 && (
                <p className="text-muted-foreground">No notes yet.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
