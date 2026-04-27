import { NextResponse } from "next/server";
import {
  extractIncomingMessages,
  handleIncomingMessage,
  verifyWebhookToken,
} from "@/lib/whatsapp/webhook-handler";
import { prisma } from "@/lib/prisma";
import crypto from "node:crypto";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge");
  const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN ?? "dev-verify-token";
  const result = verifyWebhookToken(mode, token, challenge, verifyToken);
  if (result) {
    return new NextResponse(result, { status: 200 });
  }
  return NextResponse.json({ error: "Verification failed" }, { status: 403 });
}

export async function POST(req: Request) {
  const companyId = await resolveCompanyId(req.headers.get("x-company-id"));
  if (!companyId) {
    return NextResponse.json(
      {
        error:
          "No target company found. Provide x-company-id header or set WHATSAPP_DEFAULT_COMPANY_SLUG.",
      },
      { status: 400 }
    );
  }

  const rawBody = await req.text();
  const signature = req.headers.get("x-hub-signature-256");
  const appSecret = process.env.WHATSAPP_APP_SECRET;
  if (appSecret && !verifyMetaSignature(rawBody, signature, appSecret)) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const incoming = extractIncomingMessages(body);
  if (!incoming.length) {
    return NextResponse.json({
      ok: true,
      message: "No inbound messages found in payload",
    });
  }

  let processed = 0;
  for (const msg of incoming) {
    await handleIncomingMessage(msg, companyId);
    processed += 1;
  }

  return NextResponse.json({ ok: true, processed });
}

function verifyMetaSignature(
  rawBody: string,
  signatureHeader: string | null,
  appSecret: string
) {
  if (!signatureHeader?.startsWith("sha256=")) return false;
  const expected = crypto
    .createHmac("sha256", appSecret)
    .update(rawBody, "utf8")
    .digest("hex");
  const received = signatureHeader.slice("sha256=".length);
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(received));
  } catch {
    return false;
  }
}

async function resolveCompanyId(headerCompanyId: string | null) {
  if (headerCompanyId) return headerCompanyId;

  const slug = process.env.WHATSAPP_DEFAULT_COMPANY_SLUG;
  if (slug) {
    const bySlug = await prisma.company.findUnique({
      where: { slug },
      select: { id: true },
    });
    if (bySlug) return bySlug.id;
  }

  const fallback = await prisma.company.findFirst({
    orderBy: { createdAt: "asc" },
    select: { id: true },
  });
  return fallback?.id ?? null;
}
