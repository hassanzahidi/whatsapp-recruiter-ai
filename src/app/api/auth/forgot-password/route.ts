import { NextResponse } from "next/server";
import { z } from "zod";
import crypto from "node:crypto";
import { prisma } from "@/lib/prisma";
import { isSmtpConfigured, sendPasswordResetEmail } from "@/lib/email";

const schema = z.object({
  email: z.string().email(),
});

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid email." }, { status: 400 });
  }

  const email = parsed.data.email.toLowerCase();
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true },
  });

  // Always return success to avoid account enumeration.
  if (!user) {
    return NextResponse.json({
      ok: true,
      message: "If the email exists, a reset link has been generated.",
    });
  }

  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = sha256(rawToken);
  const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

  await prisma.passwordResetToken.create({
    data: {
      userId: user.id,
      tokenHash,
      expiresAt,
    },
  });

  const baseUrl = process.env.AUTH_URL ?? new URL(req.url).origin;
  const resetUrl = `${baseUrl}/reset-password?token=${rawToken}`;

  if (isSmtpConfigured()) {
    try {
      await sendPasswordResetEmail({ toEmail: user.email, resetUrl });
    } catch (error) {
      console.error("[password-reset-email] failed", error);
      return NextResponse.json(
        { error: "Could not send reset email. Please try again later." },
        { status: 500 }
      );
    }
  } else {
    // Dev fallback when SMTP is not configured.
    console.log(`[password-reset] ${user.email}: ${resetUrl}`);
  }

  return NextResponse.json({
    ok: true,
    message: "If the email exists, a reset link has been generated.",
    ...(!isSmtpConfigured() && process.env.NODE_ENV !== "production"
      ? { resetUrl }
      : {}),
  });
}

function sha256(value: string) {
  return crypto.createHash("sha256").update(value).digest("hex");
}
