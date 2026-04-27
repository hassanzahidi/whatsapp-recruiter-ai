import { prisma } from "@/lib/prisma";

/**
 * Meta WhatsApp Cloud API helpers.
 */
export function verifyWebhookToken(
  mode: string | null,
  token: string | null,
  challenge: string | null,
  verifyToken: string
): string | null {
  if (mode === "subscribe" && token === verifyToken) {
    return challenge;
  }
  return null;
}

export type IncomingWaPayload = {
  from: string;
  messageId: string;
  profileName?: string;
  text?: string;
  attachmentUrl?: string;
  attachmentName?: string;
  sentAt?: Date;
};

export async function handleIncomingMessage(
  payload: IncomingWaPayload,
  companyId: string
): Promise<{ ok: boolean; message: string }> {
  const normalizedPhone = normalizePhone(payload.from);
  const candidate = await upsertCandidateFromPhone({
    companyId,
    phone: normalizedPhone,
    nameHint: payload.profileName,
  });

  if (payload.messageId) {
    await prisma.whatsAppMessage.upsert({
      where: { waMessageId: payload.messageId },
      create: {
        companyId,
        candidateId: candidate.id,
        waMessageId: payload.messageId,
        direction: "INBOUND",
        body: payload.text ?? "(No text content)",
        attachmentUrl: payload.attachmentUrl,
        attachmentName: payload.attachmentName,
        sentAt: payload.sentAt ?? new Date(),
      },
      update: {
        candidateId: candidate.id,
        body: payload.text ?? "(No text content)",
        attachmentUrl: payload.attachmentUrl,
        attachmentName: payload.attachmentName,
        sentAt: payload.sentAt ?? new Date(),
      },
    });
  } else {
    await prisma.whatsAppMessage.create({
      data: {
        companyId,
        candidateId: candidate.id,
        direction: "INBOUND",
        body: payload.text ?? "(No text content)",
        attachmentUrl: payload.attachmentUrl,
        attachmentName: payload.attachmentName,
        sentAt: payload.sentAt ?? new Date(),
      },
    });
  }

  return {
    ok: true,
    message: "Message persisted",
  };
}

async function upsertCandidateFromPhone(args: {
  companyId: string;
  phone: string;
  nameHint?: string;
}) {
  const existing = await prisma.candidate.findFirst({
    where: {
      companyId: args.companyId,
      phone: args.phone,
    },
  });
  if (existing) return existing;

  return prisma.candidate.create({
    data: {
      companyId: args.companyId,
      fullName: args.nameHint?.trim() || `WhatsApp Candidate ${args.phone}`,
      phone: args.phone,
      summary: "Auto-created from WhatsApp inbound webhook.",
    },
  });
}

function normalizePhone(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return "unknown";
  if (trimmed.startsWith("+")) {
    return `+${trimmed.slice(1).replace(/[^\d]/g, "")}`;
  }
  return `+${trimmed.replace(/[^\d]/g, "")}`;
}

type MetaWebhookPayload = {
  entry?: Array<{
    changes?: Array<{
      value?: {
        contacts?: Array<{ profile?: { name?: string }; wa_id?: string }>;
        messages?: Array<{
          id?: string;
          from?: string;
          timestamp?: string;
          type?: string;
          text?: { body?: string };
          document?: { id?: string; filename?: string; mime_type?: string };
          image?: { id?: string; mime_type?: string };
          audio?: { id?: string; mime_type?: string };
          video?: { id?: string; mime_type?: string };
        }>;
      };
    }>;
  }>;
};

export function extractIncomingMessages(payload: unknown): IncomingWaPayload[] {
  const parsed = payload as MetaWebhookPayload;
  const result: IncomingWaPayload[] = [];

  for (const entry of parsed.entry ?? []) {
    for (const change of entry.changes ?? []) {
      const value = change.value;
      const contacts = value?.contacts ?? [];
      const messages = value?.messages ?? [];

      for (const msg of messages) {
        if (!msg.from || !msg.id) continue;
        const profile = contacts.find((c) => c.wa_id === msg.from);
        const attachmentMeta =
          msg.document ?? msg.image ?? msg.audio ?? msg.video ?? undefined;
        const attachmentId = attachmentMeta?.id;

        result.push({
          from: msg.from,
          messageId: msg.id,
          profileName: profile?.profile?.name,
          text:
            msg.text?.body ??
            (msg.type ? `[${msg.type} message]` : "[message received]"),
          attachmentName:
            msg.document?.filename ??
            (msg.type && msg.type !== "text" ? `${msg.type} attachment` : undefined),
          attachmentUrl: attachmentId
            ? `whatsapp-media-id:${attachmentId}`
            : undefined,
          sentAt: msg.timestamp
            ? new Date(Number(msg.timestamp) * 1000)
            : new Date(),
        });
      }
    }
  }

  return result;
}
