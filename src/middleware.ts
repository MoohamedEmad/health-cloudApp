import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
    //نستقبل الكوكيز الي فيها بيانات الجلسة والي هوا الاي دي والدور تاع المستخدم
  
  const sessionCookie = request.cookies.get("session_user")?.value;
  //ونخزن المسار الي بدو يدخله المستخدم
  const { pathname } = request.nextUrl;

  let userRole = null;
  if (sessionCookie) {
    try {
        //لتعامل معهjsonبدنا نحول الكوكي بدل نص الى
      const parsed = JSON.parse(sessionCookie);  
      //userRoleنمسك الدور ونحطه في المتغير
      userRole = parsed.role; 
    } catch {
      userRole = null;
    }
  }

  // نمنع المستخدم من الرجوع الى صفحة تسجيل الدخول بعد دخوله لصفحته عن طريق زر الرجوع في المتصفح
  if ((pathname === "/login" || pathname === "/register") && userRole === "ADMIN") {
    return NextResponse.redirect(new URL("/admin", request.url));
  }
  if ((pathname === "/login" || pathname === "/register") && userRole === "patient") {
    return NextResponse.redirect(new URL("/patient", request.url));
  }

  if (pathname.startsWith("/patient") && userRole !== "patient") {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  if (pathname.startsWith("/api/patient") && userRole !== "patient") {
    return NextResponse.json({ success: false }, { status: 401 });
  }
  if ((pathname === "/login" || pathname === "/register") && userRole === "doctor") {
  return NextResponse.redirect(new URL("/doctor", request.url));
}
if (pathname.startsWith("/doctor") && userRole !== "doctor") {
  return NextResponse.redirect(new URL("/login", request.url));
}
   //يمنعه url اذا حاول شخص الدخول عن طريق لصق المسار في 
  if (pathname.startsWith("/admin") && userRole !== "ADMIN") {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // حماية بيانات المدير
  if (pathname.startsWith("/api/admin") && userRole !== "ADMIN") {
    return NextResponse.json({ success: false, error: "يجب تسجيل الدخول كمدير" }, { status: 401 });
  }

  return NextResponse.next();
}

// تحديد المسارات التي يراقبها الحارس
export const config = {
  matcher: ["/api/admin/:path*", "/doctor/:path*", "/admin/:path*", "/patient/:path*", "/api/patient/:path*", "/login", "/register"],
};