"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ApplicationStatus } from "@prisma/client";

const statuses: ApplicationStatus[] = [
  "NEW",
  "UNDER_REVIEW",
  "SHORTLISTED",
  "INTERVIEW",
  "REJECTED",
  "HIRED",
];

export function ApplicantsFilters({
  jobs,
}: {
  jobs: { id: string; title: string }[];
}) {
  const router = useRouter();
  const sp = useSearchParams();

  function apply(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const params = new URLSearchParams();
    const jobId = fd.get("jobId") as string;
    const status = fd.get("status") as string;
    const minScore = fd.get("minScore") as string;
    const city = fd.get("city") as string;
    if (jobId && jobId !== "all") params.set("jobId", jobId);
    if (status && status !== "all") params.set("status", status);
    if (minScore) params.set("minScore", minScore);
    if (city) params.set("city", city);
    router.push(`/applicants?${params.toString()}`);
  }

  return (
    <form
      onSubmit={apply}
      className="flex flex-wrap items-end gap-4 rounded-xl border bg-card p-4"
    >
      <div className="space-y-2">
        <Label htmlFor="jobId">Job</Label>
        <select
          id="jobId"
          name="jobId"
          defaultValue={sp.get("jobId") ?? "all"}
          className="flex h-9 w-[200px] rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="all">All jobs</option>
          {jobs.map((j) => (
            <option key={j.id} value={j.id}>
              {j.title}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="status">Status</Label>
        <select
          id="status"
          name="status"
          defaultValue={sp.get("status") ?? "all"}
          className="flex h-9 w-[180px] rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="all">Any status</option>
          {statuses.map((s) => (
            <option key={s} value={s}>
              {s.replace("_", " ")}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="minScore">Min AI score</Label>
        <Input
          id="minScore"
          name="minScore"
          type="number"
          className="w-24"
          defaultValue={sp.get("minScore") ?? ""}
          min={0}
          max={100}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="city">City contains</Label>
        <Input
          id="city"
          name="city"
          defaultValue={sp.get("city") ?? ""}
          className="w-40"
        />
      </div>
      <Button type="submit">Apply</Button>
    </form>
  );
}
