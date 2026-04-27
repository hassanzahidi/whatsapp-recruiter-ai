# WhatsApp Recruiter AI

Full-stack SaaS scaffold for recruiters: public marketing site, authenticated portal, PostgreSQL + Prisma data model, NextAuth (credentials), WhatsApp webhook placeholder, and AI abstractions for resume parsing and job matching.

## Stack

- **Framework:** Next.js 15 (App Router), TypeScript, Tailwind CSS, shadcn/ui-style components
- **Data:** PostgreSQL, Prisma ORM
- **Auth:** NextAuth v5 (JWT + credentials)
- **Charts:** Recharts (analytics funnel)

## Prerequisites

- Node.js 20+
- PostgreSQL 14+

## Setup

1. **Install dependencies**

   ```bash
   cd whatsapp-recruiter-ai
   npm install
   ```

2. **Environment**

   Copy `.env.example` to `.env` and set:

   - `DATABASE_URL` — your PostgreSQL connection string
   - `AUTH_SECRET` — random string (e.g. `openssl rand -base64 32`)
   - `AUTH_URL` — e.g. `http://localhost:3000` for local dev
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` — for sending real password reset emails
   - `WHATSAPP_VERIFY_TOKEN` — token you configure in Meta’s WhatsApp webhook (used by GET verification on `/api/webhooks/whatsapp`)

3. **Database**

   ```bash
   npx prisma generate
   npx prisma db push
   npm run db:seed
   ```

   Or use migrations: `npx prisma migrate dev --name init`

4. **Run**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Demo users (after seed)

| Role           | Email               | Password     |
|----------------|---------------------|-------------|
| Super Admin    | superadmin@demo.com | admin1234 |
| Company Admin  | admin@acme.com      | password123 |
| Recruiter      | recruiter@acme.com  | password123 |

Sign up creates a new company and company admin (separate from seed data).

## Project layout

- `src/app/(marketing)/` — Home, Features, Pricing, About, Contact, Login, Signup
- `src/app/(portal)/` — Dashboard, Jobs, Applicants, Candidate detail, Shortlist, WhatsApp inbox, Analytics, Team, Settings, Super Admin
- `src/app/api/auth/` — NextAuth + register
- `src/app/api/webhooks/whatsapp` — Cloud API verification + POST placeholder
- `src/app/api/export/applications` — Shortlist CSV (and `?format=pdf` for printable HTML)
- `src/app/api/upload/resume` — Upload placeholder
- `src/lib/ai/` — `parseResumeFromText`, `matchCandidateToJob` (replace with real AI)
- `src/lib/whatsapp/` — Webhook helpers
- `prisma/schema.prisma` — Users, Companies, Jobs, Candidates, Applications, Resumes, Skills, Experience, Education, WhatsApp messages, Notes, Activity logs

## WhatsApp integration

1. Set `WHATSAPP_VERIFY_TOKEN` in `.env` to match your Meta app’s verify token.
2. Point the webhook URL to `https://your-domain/api/webhooks/whatsapp`.
3. Implement persistence in `handleIncomingMessage` (`src/lib/whatsapp/webhook-handler.ts`) using Prisma (create `WhatsAppMessage`, link `Candidate`, enqueue resume parsing).

## AI integration

- **Parsing:** `src/lib/ai/resume-parser.ts` — swap for OpenAI / Anthropic / custom model.
- **Matching:** `src/lib/ai/job-matcher.ts` — replace heuristic with embeddings + LLM scoring.

## Scripts

| Command            | Description              |
|--------------------|--------------------------|
| `npm run dev`      | Next.js dev (Turbopack)  |
| `npm run build`    | Production build         |
| `npm run lint`     | ESLint                   |
| `npm run db:seed`  | Run `prisma/seed.ts`     |
| `npm run db:studio`| Prisma Studio            |

## Password Reset Email

- `POST /api/auth/forgot-password` now sends real email when SMTP env vars are configured.
- If SMTP is not configured (local dev), it returns a `resetUrl` in API response and logs it in server output.

## License

MIT (adjust as needed for your organization).
