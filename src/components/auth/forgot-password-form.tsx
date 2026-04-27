"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [resetUrl, setResetUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    setResetUrl(null);
    const res = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) {
      setMessage(data.error ?? "Failed to create reset link.");
      return;
    }
    setMessage(data.message ?? "If the email exists, reset link has been sent.");
    if (typeof data.resetUrl === "string") {
      setResetUrl(data.resetUrl);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Generating..." : "Send reset link"}
      </Button>
      {message && <p className="text-sm text-muted-foreground">{message}</p>}
      {resetUrl && (
        <p className="text-sm">
          Dev reset link:{" "}
          <a
            href={resetUrl}
            className="text-primary underline-offset-4 hover:underline break-all"
          >
            {resetUrl}
          </a>
        </p>
      )}
    </form>
  );
}
