import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const sessionCookie = request.cookies.get("session_user")?.value;
  const { pathname } = request.nextUrl;

  let userRole: string | null = null;
  if (sessionCookie) {
    try {
      const parsed = JSON.parse(sessionCookie);
      userRole = parsed.role ? String(parsed.role).toUpperCase() : null;
    } catch {
      userRole = null;
    }
  }

  // توجيه تلقائي من صفحة الدخول حسب الدور
  if (pathname === "/login" || pathname === "/register") {
    if (userRole === "ADMIN") return NextResponse.redirect(new URL("/admin", request.url));
    if (userRole === "DOCTOR") return NextResponse.redirect(new URL("/doctor", request.url));
    if (userRole === "PATIENT") return NextResponse.redirect(new URL("/patient", request.url));
  }

  // حماية مسار الطبيب
  if (pathname.startsWith("/doctor") && userRole !== "DOCTOR") {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // حماية مسار المريض
  if (pathname.startsWith("/patient") && userRole !== "PATIENT") {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // حماية مسار الأدمن
  if (pathname.startsWith("/admin") && userRole !== "ADMIN") {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/doctor/:path*", "/patient/:path*", "/login", "/register"],
};
