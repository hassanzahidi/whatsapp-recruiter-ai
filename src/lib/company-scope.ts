import type { UserRole } from "@prisma/client";

/** Prisma where clause for company-scoped models */
export function companyIdFilter(user: {
  role: UserRole;
  companyId: string | null;
}): { companyId: string } | Record<string, never> {
  if (user.role === "SUPER_ADMIN") {
    return {};
  }
  if (!user.companyId) {
    return { companyId: "___none___" };
  }
  return { companyId: user.companyId };
}
