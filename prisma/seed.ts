import { PrismaClient, ApplicationStatus, UserRole, MessageDirection } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function resetDemoCompany(slug: string) {
  const existing = await prisma.company.findUnique({ where: { slug } });
  if (!existing) return;
  await prisma.activityLog.deleteMany({ where: { companyId: existing.id } });
  await prisma.candidateApplication.deleteMany({
    where: { candidate: { companyId: existing.id } },
  });
  await prisma.whatsAppMessage.deleteMany({ where: { companyId: existing.id } });
  await prisma.note.deleteMany({
    where: { candidate: { companyId: existing.id } },
  });
  await prisma.resume.deleteMany({
    where: { candidate: { companyId: existing.id } },
  });
  await prisma.candidateSkill.deleteMany({
    where: { candidate: { companyId: existing.id } },
  });
  await prisma.candidateExperience.deleteMany({
    where: { candidate: { companyId: existing.id } },
  });
  await prisma.candidateEducation.deleteMany({
    where: { candidate: { companyId: existing.id } },
  });
  await prisma.candidate.deleteMany({ where: { companyId: existing.id } });
  await prisma.job.deleteMany({ where: { companyId: existing.id } });
  await prisma.user.deleteMany({ where: { companyId: existing.id } });
  await prisma.company.delete({ where: { id: existing.id } });
}

async function main() {
  await resetDemoCompany("acme-hiring");

  const passwordHash = await bcrypt.hash("password123", 10);
  const superAdminPasswordHash = await bcrypt.hash("admin1234", 10);

  const company = await prisma.company.upsert({
    where: { slug: "acme-hiring" },
    update: {},
    create: {
      name: "Acme Hiring",
      slug: "acme-hiring",
      industry: "Technology",
      website: "https://acme.example",
    },
  });

  const superAdmin = await prisma.user.upsert({
    where: { email: "superadmin@demo.com" },
    update: {
      passwordHash: superAdminPasswordHash,
      name: "Super Admin",
      role: UserRole.SUPER_ADMIN,
      companyId: null,
    },
    create: {
      email: "superadmin@demo.com",
      name: "Super Admin",
      passwordHash: superAdminPasswordHash,
      role: UserRole.SUPER_ADMIN,
    },
  });

  const companyAdmin = await prisma.user.upsert({
    where: { email: "admin@acme.com" },
    update: {},
    create: {
      email: "admin@acme.com",
      name: "Company Admin",
      passwordHash,
      role: UserRole.COMPANY_ADMIN,
      companyId: company.id,
    },
  });

  const recruiter = await prisma.user.upsert({
    where: { email: "recruiter@acme.com" },
    update: {},
    create: {
      email: "recruiter@acme.com",
      name: "Alex Recruiter",
      passwordHash,
      role: UserRole.RECRUITER,
      companyId: company.id,
    },
  });

  const job1 = await prisma.job.create({
    data: {
      companyId: company.id,
      title: "Senior Full-Stack Engineer",
      description:
        "Build scalable hiring tools with Next.js, PostgreSQL, and integrations. Own features end-to-end.",
      requiredSkills: ["TypeScript", "React", "Node.js", "PostgreSQL", "AWS"],
      salaryMin: 140000,
      salaryMax: 180000,
      currency: "USD",
      location: "Remote (US)",
      remote: true,
      experienceMin: 5,
      experienceMax: 12,
      status: "open",
    },
  });

  const job2 = await prisma.job.create({
    data: {
      companyId: company.id,
      title: "Product Designer",
      description:
        "Design recruiter workflows, dashboards, and mobile-friendly experiences.",
      requiredSkills: ["Figma", "UX Research", "Design Systems", "Prototyping"],
      salaryMin: 110000,
      salaryMax: 145000,
      currency: "USD",
      location: "New York, NY",
      remote: false,
      experienceMin: 3,
      experienceMax: 8,
      status: "open",
    },
  });

  const c1 = await prisma.candidate.create({
    data: {
      companyId: company.id,
      fullName: "Jordan Lee",
      email: "jordan.lee@email.com",
      phone: "+14155550123",
      city: "San Francisco",
      country: "US",
      headline: "Staff Engineer · Platform",
      summary: "10+ years building SaaS. Led migrations to TypeScript and microservices.",
      yearsExperience: 10,
      expectedSalary: 165000,
      skills: {
        create: [
          { name: "TypeScript", level: 5 },
          { name: "React", level: 5 },
          { name: "Node.js", level: 4 },
          { name: "PostgreSQL", level: 4 },
          { name: "AWS", level: 3 },
        ],
      },
      experiences: {
        create: [
          {
            company: "Northwind",
            title: "Principal Engineer",
            startYear: 2019,
            endYear: undefined,
            description: "Platform team, hiring tooling.",
          },
        ],
      },
      educations: {
        create: [
          {
            institution: "State University",
            degree: "BS",
            field: "Computer Science",
            year: 2012,
          },
        ],
      },
      resumes: {
        create: {
          fileName: "jordan-lee.pdf",
          mimeType: "application/pdf",
          storageUrl: "https://example.com/resumes/jordan-lee.pdf",
          rawText:
            "Jordan Lee\nSkills: TypeScript, React, Node.js, PostgreSQL, AWS\nExperience: 10 years in SaaS.",
          parsedAt: new Date(),
        },
      },
    },
  });

  const c2 = await prisma.candidate.create({
    data: {
      companyId: company.id,
      fullName: "Sam Rivera",
      email: "sam.r@email.com",
      phone: "+12125550199",
      city: "New York",
      country: "US",
      headline: "Designer · Systems",
      summary: "Design systems and recruiter dashboards.",
      yearsExperience: 6,
      expectedSalary: 120000,
      skills: {
        create: [
          { name: "Figma", level: 5 },
          { name: "UX Research", level: 4 },
          { name: "Design Systems", level: 5 },
          { name: "Prototyping", level: 4 },
        ],
      },
      experiences: {
        create: [
          {
            company: "Contoso",
            title: "Senior Product Designer",
            startYear: 2020,
            description: "Led design for B2B workflows.",
          },
        ],
      },
      educations: {
        create: [
          {
            institution: "Design Institute",
            degree: "BFA",
            field: "Interaction Design",
            year: 2017,
          },
        ],
      },
      resumes: {
        create: {
          fileName: "sam-rivera.pdf",
          mimeType: "application/pdf",
          storageUrl: "https://example.com/resumes/sam-rivera.pdf",
          rawText: "Sam Rivera — Figma, UX Research, Design Systems",
          parsedAt: new Date(),
        },
      },
    },
  });

  const c3 = await prisma.candidate.create({
    data: {
      companyId: company.id,
      fullName: "Priya Shah",
      email: "priya.shah@email.com",
      city: "Austin",
      country: "US",
      headline: "Full-Stack Engineer",
      summary: "Startup background; strong React and APIs.",
      yearsExperience: 4,
      expectedSalary: 135000,
      skills: {
        create: [
          { name: "TypeScript", level: 4 },
          { name: "React", level: 5 },
          { name: "Node.js", level: 3 },
        ],
      },
      resumes: {
        create: {
          fileName: "priya-shah.pdf",
          mimeType: "application/pdf",
          storageUrl: "https://example.com/resumes/priya-shah.pdf",
          rawText: "Priya Shah — React heavy, learning PostgreSQL",
          parsedAt: new Date(),
        },
      },
    },
  });

  await prisma.candidateApplication.createMany({
    data: [
      {
        candidateId: c1.id,
        jobId: job1.id,
        status: ApplicationStatus.SHORTLISTED,
        aiScore: 88,
        aiSummary: "Strong alignment on stack and seniority.",
        strengths: ["TypeScript", "React", "PostgreSQL"],
        missingSkills: [],
        fitExplanation: "Meets core requirements; proceed to technical screen.",
        source: "whatsapp",
      },
      {
        candidateId: c2.id,
        jobId: job2.id,
        status: ApplicationStatus.INTERVIEW,
        aiScore: 91,
        aiSummary: "Excellent design-system fit.",
        strengths: ["Figma", "Design Systems"],
        missingSkills: [],
        fitExplanation: "Schedule portfolio review.",
        source: "whatsapp",
      },
      {
        candidateId: c3.id,
        jobId: job1.id,
        status: ApplicationStatus.UNDER_REVIEW,
        aiScore: 62,
        aiSummary: "Promising React skills; gaps on backend depth.",
        strengths: ["React", "TypeScript"],
        missingSkills: ["PostgreSQL", "AWS"],
        fitExplanation: "Consider mid-level track or pairing on infra.",
        source: "whatsapp",
      },
    ],
  });

  await prisma.whatsAppMessage.createMany({
    data: [
      {
        companyId: company.id,
        candidateId: c1.id,
        waMessageId: "wamid.seed1",
        direction: MessageDirection.INBOUND,
        body: "Hi, I'd love to apply for the Senior Full-Stack role. Resume attached.",
        attachmentUrl: "https://example.com/resumes/jordan-lee.pdf",
        attachmentName: "jordan-lee.pdf",
      },
      {
        companyId: company.id,
        candidateId: c2.id,
        waMessageId: "wamid.seed2",
        direction: MessageDirection.INBOUND,
        body: "Portfolio link + PDF resume for Product Designer role.",
        attachmentUrl: "https://example.com/resumes/sam-rivera.pdf",
        attachmentName: "sam-rivera.pdf",
      },
    ],
  });

  await prisma.note.create({
    data: {
      candidateId: c1.id,
      authorId: recruiter.id,
      body: "Strong system design signals — schedule system design round.",
    },
  });

  await prisma.activityLog.createMany({
    data: [
      {
        userId: recruiter.id,
        companyId: company.id,
        action: "VIEW_CANDIDATE",
        meta: { candidateId: c1.id },
      },
      {
        userId: companyAdmin.id,
        companyId: company.id,
        action: "UPDATE_JOB",
        meta: { jobId: job1.id },
      },
    ],
  });

  console.log("Seed complete.", {
    superAdmin: superAdmin.email,
    companyAdmin: companyAdmin.email,
    recruiter: recruiter.email,
    company: company.slug,
    jobs: [job1.id, job2.id],
    candidates: [c1.id, c2.id, c3.id],
  });
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
