"use client";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import {
  addNote,
  recomputeAiMatch,
  updateApplicationStatus,
} from "@/app/(portal)/candidates/[id]/actions";
import type { ApplicationStatus } from "@prisma/client";

const statuses: ApplicationStatus[] = [
  "NEW",
  "UNDER_REVIEW",
  "SHORTLISTED",
  "INTERVIEW",
  "REJECTED",
  "HIRED",
];

export function CandidateActions({
  applicationId,
  candidateId,
  applications,
  showNoteForm,
}: {
  applicationId?: string | undefined;
  candidateId?: string;
  applications?: { id: string; jobTitle: string; status: ApplicationStatus }[];
  showNoteForm?: boolean;
}) {
  const [loading, setLoading] = useState(false);
  const [note, setNote] = useState("");

  async function onRecompute() {
    if (!applicationId) return;
    setLoading(true);
    await recomputeAiMatch(applicationId);
    setLoading(false);
  }

  async function onStatusChange(id: string, v: ApplicationStatus) {
    setLoading(true);
    await updateApplicationStatus(id, v);
    setLoading(false);
  }

  async function onAddNote() {
    if (!candidateId || !note.trim()) return;
    setLoading(true);
    await addNote(candidateId, note.trim());
    setNote("");
    setLoading(false);
  }

  return (
    <div className="flex flex-col gap-4">
      {applicationId && (
        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={onRecompute} disabled={loading}>
            Recompute AI match
          </Button>
        </div>
      )}
      {applications && applications.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium">Pipeline status</p>
          <div className="flex flex-col gap-2">
            {applications.map((a) => (
              <div
                key={a.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-md border p-2"
              >
                <span className="text-sm">{a.jobTitle}</span>
                <Select
                  value={a.status}
                  onValueChange={(v) => onStatusChange(a.id, v as ApplicationStatus)}
                  disabled={loading}
                >
                  <SelectTrigger className="w-[180px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {statuses.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s.replace("_", " ")}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ))}
          </div>
        </div>
      )}
      {showNoteForm && candidateId && (
        <div className="space-y-2">
          <p className="text-sm font-medium">Add note</p>
          <Input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Interview feedback, next steps…"
          />
          <Button type="button" onClick={onAddNote} disabled={loading}>
            Save note
          </Button>
        </div>
      )}
    </div>
  );
}
