import nodemailer from "nodemailer";

type PasswordResetMailInput = {
  toEmail: string;
  resetUrl: string;
};

function smtpConfig() {
  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : undefined;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM;

  return { host, port, user, pass, from };
}

export function isSmtpConfigured() {
  const { host, port, user, pass, from } = smtpConfig();
  return Boolean(host && port && user && pass && from);
}

export async function sendPasswordResetEmail(input: PasswordResetMailInput) {
  const cfg = smtpConfig();
  if (!cfg.host || !cfg.port || !cfg.user || !cfg.pass || !cfg.from) {
    throw new Error(
      "SMTP is not fully configured. Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM."
    );
  }

  const secure = cfg.port === 465;
  const transporter = nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure,
    auth: {
      user: cfg.user,
      pass: cfg.pass,
    },
  });

  await transporter.sendMail({
    from: cfg.from,
    to: input.toEmail,
    subject: "Reset your password - WhatsApp Recruiter AI",
    text: [
      "We received a request to reset your password.",
      "",
      `Reset link: ${input.resetUrl}`,
      "",
      "This link expires in 30 minutes.",
      "If you did not request this, you can ignore this email.",
    ].join("\n"),
    html: `
      <p>We received a request to reset your password.</p>
      <p><a href="${escapeHtml(input.resetUrl)}">Reset your password</a></p>
      <p>This link expires in 30 minutes.</p>
      <p>If you did not request this, you can ignore this email.</p>
    `,
  });
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
