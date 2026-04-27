"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

type JobOption = {
  id: string;
  title: string;
};

export function ResumeUploadPanel({
  jobs,
  companyId,
  isSuperAdmin,
}: {
  jobs: JobOption[];
  companyId: string | null;
  isSuperAdmin: boolean;
}) {
  const [singleMessage, setSingleMessage] = useState<string | null>(null);
  const [bulkMessage, setBulkMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState<"single" | "bulk" | null>(null);

  async function submitSingle(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy("single");
    setSingleMessage(null);
    const formData = new FormData(e.currentTarget);
    formData.set("mode", "single");
    const res = await fetch("/api/upload/resume", {
      method: "POST",
      body: formData,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setSingleMessage(data.error ?? "Upload failed.");
      setBusy(null);
      return;
    }
    setSingleMessage("Resume uploaded and candidate created.");
    e.currentTarget.reset();
    setBusy(null);
  }

  async function submitBulk(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy("bulk");
    setBulkMessage(null);
    const formData = new FormData(e.currentTarget);
    formData.set("mode", "bulk");
    const res = await fetch("/api/upload/resume", {
      method: "POST",
      body: formData,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setBulkMessage(data.error ?? "Bulk upload failed.");
      setBusy(null);
      return;
    }
    setBulkMessage(
      `Bulk upload complete. ${data.uploaded ?? 0} files processed.`
    );
    e.currentTarget.reset();
    setBusy(null);
  }

  return (
    <Tabs defaultValue="single" className="rounded-xl border bg-card p-4">
      <TabsList>
        <TabsTrigger value="single">Single candidate</TabsTrigger>
        <TabsTrigger value="bulk">Bulk resumes</TabsTrigger>
      </TabsList>

      <TabsContent value="single" className="mt-4">
        <form
          onSubmit={submitSingle}
          className="grid gap-4 md:grid-cols-2"
          encType="multipart/form-data"
        >
          {isSuperAdmin && (
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="single-companyId">Company ID</Label>
              <Input
                id="single-companyId"
                name="companyId"
                defaultValue={companyId ?? ""}
                placeholder="Company ID"
                required
              />
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="fullName">Full name</Label>
            <Input id="fullName" name="fullName" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email (optional)</Label>
            <Input id="email" name="email" type="email" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone (optional)</Label>
            <Input id="phone" name="phone" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="city">City (optional)</Label>
            <Input id="city" name="city" />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="single-jobId">Attach to job (optional)</Label>
            <select
              id="single-jobId"
              name="jobId"
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              defaultValue=""
            >
              <option value="">No job</option>
              {jobs.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.title}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="resume">Resume file</Label>
            <Input id="resume" name="resume" type="file" required />
          </div>
          <div className="md:col-span-2 flex items-center gap-3">
            <Button type="submit" disabled={busy === "single"}>
              {busy === "single" ? "Uploading..." : "Upload resume"}
            </Button>
            {singleMessage && (
              <p className="text-sm text-muted-foreground">{singleMessage}</p>
            )}
          </div>
        </form>
      </TabsContent>

      <TabsContent value="bulk" className="mt-4">
        <form
          onSubmit={submitBulk}
          className="grid gap-4 md:grid-cols-2"
          encType="multipart/form-data"
        >
          {isSuperAdmin && (
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="bulk-companyId">Company ID</Label>
              <Input
                id="bulk-companyId"
                name="companyId"
                defaultValue={companyId ?? ""}
                placeholder="Company ID"
                required
              />
            </div>
          )}
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="bulk-jobId">Attach all to job (optional)</Label>
            <select
              id="bulk-jobId"
              name="jobId"
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              defaultValue=""
            >
              <option value="">No job</option>
              {jobs.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.title}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="resumes">Resume files (multiple)</Label>
            <Input id="resumes" name="resumes" type="file" multiple required />
          </div>
          <div className="md:col-span-2 flex items-center gap-3">
            <Button type="submit" disabled={busy === "bulk"}>
              {busy === "bulk" ? "Uploading..." : "Upload all"}
            </Button>
            {bulkMessage && (
              <p className="text-sm text-muted-foreground">{bulkMessage}</p>
            )}
          </div>
        </form>
      </TabsContent>
    </Tabs>
  );
}
