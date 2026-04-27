import { auth } from "@/auth";
import { NextResponse } from "next/server";

const publicPrefixes = [
  "/",
  "/features",
  "/pricing",
  "/about",
  "/contact",
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
];

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const isPublic = publicPrefixes.some(
    (p) => pathname === p || (p !== "/" && pathname.startsWith(p))
  );

  if (isPublic) {
    return NextResponse.next();
  }

  if (!req.auth) {
    const login = new URL("/login", req.nextUrl.origin);
    login.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(login);
  }

  const role = req.auth.user?.role;
  if (pathname.startsWith("/admin") && role !== "SUPER_ADMIN") {
    return NextResponse.redirect(new URL("/dashboard", req.nextUrl.origin));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    /*
     * Run on pages only; API routes use auth() inside handlers (401 JSON instead of redirect).
     */
    "/((?!api/|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
