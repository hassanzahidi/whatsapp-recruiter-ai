export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-3xl font-bold tracking-tight">About</h1>
      <p className="mt-6 text-muted-foreground">
        WhatsApp Recruiter AI was built to mirror how candidates actually apply
        in high-growth markets — on mobile, asynchronously, with attachments.
        The product centralizes those conversations, structures resume data, and
        helps recruiters decide faster with transparent AI scoring.
      </p>
      <p className="mt-4 text-muted-foreground">
        This repository is a developer-ready scaffold: PostgreSQL + Prisma,
        Next.js App Router, NextAuth credentials, and pluggable AI / WhatsApp
        modules so you can ship your own integrations.
      </p>
    </div>
  );
}
