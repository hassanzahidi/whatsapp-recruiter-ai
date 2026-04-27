import Link from "next/link";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ reset?: string; registered?: string }>;
}) {
  const sp = await searchParams;

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md items-center px-4 py-16">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Log in</CardTitle>
          <CardDescription>
            Use demo accounts from the README or your seeded users.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {sp.registered === "1" && (
            <p className="rounded-md border border-emerald-300 bg-emerald-50 p-2 text-sm text-emerald-700">
              Account created. Please sign in.
            </p>
          )}
          {sp.reset === "1" && (
            <p className="rounded-md border border-emerald-300 bg-emerald-50 p-2 text-sm text-emerald-700">
              Password reset successful. Please sign in with your new password.
            </p>
          )}
          <Suspense fallback={<p className="text-sm text-muted-foreground">Loading…</p>}>
            <LoginForm />
          </Suspense>
          <p className="text-center text-sm text-muted-foreground">
            No account?{" "}
            <Link href="/signup" className="text-primary underline-offset-4 hover:underline">
              Sign up
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
