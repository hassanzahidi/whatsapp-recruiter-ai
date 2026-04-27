import { auth } from "@/auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user) return null;

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          Profile and workspace preferences (placeholder forms).
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>Displayed to team members.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" defaultValue={session.user.name ?? ""} readOnly />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" defaultValue={session.user.email ?? ""} readOnly />
          </div>
          <Button type="button" disabled>
            Save (wire API)
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Integrations</CardTitle>
          <CardDescription>
            WhatsApp Cloud API token and AI provider keys belong in environment
            variables for production.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          <p>
            See <code className="rounded bg-muted px-1">README.md</code> for{" "}
            <code className="rounded bg-muted px-1">WHATSAPP_VERIFY_TOKEN</code>,{" "}
            <code className="rounded bg-muted px-1">DATABASE_URL</code>, and AI
            hooks.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
