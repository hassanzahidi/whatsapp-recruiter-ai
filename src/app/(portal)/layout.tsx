import { auth } from "@/auth";
import { AppSidebar } from "@/components/dashboard/app-sidebar";
import { TopBar } from "@/components/dashboard/top-bar";
import { redirect } from "next/navigation";

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  const { name, email, role } = session.user;

  return (
    <div className="flex min-h-screen">
      <AppSidebar role={role} className="hidden md:flex" />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar name={name} email={email} role={role} />
        <div className="flex-1 overflow-auto bg-muted/20 p-4 md:p-6">{children}</div>
      </div>
    </div>
  );
}
