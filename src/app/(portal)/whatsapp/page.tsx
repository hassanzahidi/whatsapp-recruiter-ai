import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { companyIdFilter } from "@/lib/company-scope";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

export default async function WhatsAppInboxPage() {
  const session = await auth();
  if (!session?.user) return null;

  const where = companyIdFilter(session.user);
  const messages = await prisma.whatsAppMessage.findMany({
    where,
    orderBy: { sentAt: "desc" },
    take: 50,
    include: {
      candidate: { select: { id: true, fullName: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">WhatsApp inbox</h1>
        <p className="text-muted-foreground">
          Messages ingested via Cloud API webhook (placeholder UI). Configure{" "}
          <code className="rounded bg-muted px-1 py-0.5 text-xs">
            /api/webhooks/whatsapp
          </code>{" "}
          in Meta Developer Console.
        </p>
      </div>

      <div className="grid gap-4">
        {messages.map((m) => (
          <Card key={m.id}>
            <CardHeader className="flex flex-row items-start justify-between gap-2 pb-2">
              <div>
                <CardTitle className="text-base">
                  {m.candidate ? (
                    <Link
                      href={`/candidates/${m.candidate.id}`}
                      className="text-primary hover:underline"
                    >
                      {m.candidate.fullName}
                    </Link>
                  ) : (
                    "Unknown sender"
                  )}
                </CardTitle>
                <CardDescription>
                  {m.sentAt.toLocaleString()} · {m.direction}
                </CardDescription>
              </div>
              {m.attachmentName && (
                <Badge variant="outline">{m.attachmentName}</Badge>
              )}
            </CardHeader>
            <CardContent>
              <p className="text-sm whitespace-pre-wrap">{m.body}</p>
              {m.attachmentUrl && (
                <p className="mt-2 text-xs text-muted-foreground break-all">
                  {m.attachmentUrl}
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
      {messages.length === 0 && (
        <p className="text-sm text-muted-foreground">No messages yet.</p>
      )}
    </div>
  );
}
