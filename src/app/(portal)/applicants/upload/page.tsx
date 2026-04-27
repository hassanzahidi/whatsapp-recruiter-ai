import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { companyIdFilter } from "@/lib/company-scope";
import { ResumeUploadPanel } from "@/components/applicants/resume-upload-panel";

export default async function UploadResumesPage() {
  const session = await auth();
  if (!session?.user) return null;

  const jobs = await prisma.job.findMany({
    where: companyIdFilter(session.user),
    select: { id: true, title: true },
    orderBy: { title: "asc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Upload resumes</h1>
        <p className="text-muted-foreground">
          Add one candidate manually or bulk upload multiple resume files.
        </p>
      </div>
      <ResumeUploadPanel
        jobs={jobs}
        companyId={session.user.companyId}
        isSuperAdmin={session.user.role === "SUPER_ADMIN"}
      />
    </div>
  );
}
