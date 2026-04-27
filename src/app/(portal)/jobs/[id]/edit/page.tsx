import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";
import { JobForm } from "@/components/jobs/job-form";

type Props = { params: Promise<{ id: string }> };

export default async function EditJobPage({ params }: Props) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user) redirect("/login");

  const job = await prisma.job.findUnique({ where: { id } });
  if (!job) notFound();

  if (
    session.user.role !== "SUPER_ADMIN" &&
    job.companyId !== session.user.companyId
  ) {
    redirect("/jobs");
  }

  const companies =
    session.user.role === "SUPER_ADMIN"
      ? await prisma.company.findMany({ orderBy: { name: "asc" } })
      : [];

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Edit job</h1>
        <p className="text-muted-foreground">{job.title}</p>
      </div>
      <JobForm
        mode="edit"
        job={job}
        companies={companies.map((c) => ({ id: c.id, name: c.name }))}
        defaultCompanyId={session.user.companyId}
      />
    </div>
  );
}
