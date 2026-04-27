"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createJob, updateJob } from "@/app/(portal)/jobs/actions";
import type { Job } from "@prisma/client";

type Props = {
  mode: "create" | "edit";
  job?: Job;
  companies: { id: string; name: string }[];
  defaultCompanyId: string | null;
};

export function JobForm({ mode, job, companies, defaultCompanyId }: Props) {
  const isSuper = companies.length > 0;

  return (
    <form
      action={mode === "create" ? createJob : job ? updateJob.bind(null, job.id) : undefined}
      className="space-y-6 rounded-xl border bg-card p-6"
    >
      {mode === "create" && isSuper && (
        <div className="space-y-2">
          <Label htmlFor="companyId">Company</Label>
          <select
            id="companyId"
            name="companyId"
            required
            defaultValue={defaultCompanyId ?? companies[0]?.id}
            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {companies.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input id="title" name="title" defaultValue={job?.title} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <textarea
          id="description"
          name="description"
          className="flex min-h-[140px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          defaultValue={job?.description}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="requiredSkills">
          Required skills (comma or newline separated)
        </Label>
        <textarea
          id="requiredSkills"
          name="requiredSkills"
          className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          defaultValue={job?.requiredSkills.join(", ")}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="location">Location</Label>
          <Input id="location" name="location" defaultValue={job?.location ?? ""} />
        </div>
        <div className="flex items-end gap-2 pb-2">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="remote" defaultChecked={job?.remote} />
            Remote friendly
          </label>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="salaryMin">Salary min</Label>
          <Input
            id="salaryMin"
            name="salaryMin"
            type="number"
            defaultValue={job?.salaryMin ?? ""}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="salaryMax">Salary max</Label>
          <Input
            id="salaryMax"
            name="salaryMax"
            type="number"
            defaultValue={job?.salaryMax ?? ""}
          />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="experienceMin">Experience min (years)</Label>
          <Input
            id="experienceMin"
            name="experienceMin"
            type="number"
            defaultValue={job?.experienceMin ?? ""}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="experienceMax">Experience max (years)</Label>
          <Input
            id="experienceMax"
            name="experienceMax"
            type="number"
            defaultValue={job?.experienceMax ?? ""}
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="status">Status</Label>
        <select
          id="status"
          name="status"
          defaultValue={job?.status ?? "open"}
          className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="open">open</option>
          <option value="paused">paused</option>
          <option value="closed">closed</option>
        </select>
      </div>
      <Button type="submit">{mode === "create" ? "Create job" : "Save changes"}</Button>
    </form>
  );
}
