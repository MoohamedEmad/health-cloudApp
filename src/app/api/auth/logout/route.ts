import { NextResponse } from "next/server";

export async function POST() {
  const response = NextResponse.json({ success: true });
  
  // حذف الكوكي من المتصفح عند تسجيل الخروج
  response.cookies.delete("session_user");
  
  return response;
}