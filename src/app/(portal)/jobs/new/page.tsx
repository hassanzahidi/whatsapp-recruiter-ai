import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { JobForm } from "@/components/jobs/job-form";
import { redirect } from "next/navigation";

export default async function NewJobPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const companies =
    session.user.role === "SUPER_ADMIN"
      ? await prisma.company.findMany({ orderBy: { name: "asc" } })
      : [];

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Create job</h1>
        <p className="text-muted-foreground">
          Detailed descriptions improve AI match quality.
        </p>
      </div>
      <JobForm
        mode="create"
        companies={companies.map((c) => ({ id: c.id, name: c.name }))}
        defaultCompanyId={session.user.companyId}
      />
    </div>
  );
}
