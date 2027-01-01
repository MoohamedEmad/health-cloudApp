import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";
import { logEvent } from "../../../../lib/audit";
import { createToken } from "../../../../lib/token";
// CRUDE انشاء الكائن الجاهز لتعامل مع الداتا بيز وعمل 
const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    //POST نتسقبل الايميل والباسورد من الطلب المرسل في  
    const { email, password } = await request.json();

    // البحث عن المستخدم في قاعدة البيانات بناءا على الايميل 
    const user = await prisma.user.findUnique({
  where: { email },
});

    // اذا ما كان الايميل موجود او كان الباسورد تاع الايميل غير مطابق يطبع جملة يوضح الخطا
    const isHashed = user?.password.startsWith("$2");
    const passwordOk = user
      ? isHashed
        ? await bcrypt.compare(password, user.password)
        : user.password === password
      : false;
    if (!user || !passwordOk) {
      return NextResponse.json(
        { success: false },
        { status: 401 }
      );
    }

    // اذا نجح تسجيل الدخول يرجع بيانات المستخدم الي دخل ايميله مع الدور تاعه
    await logEvent(user.id, "LOGIN", `تسجيل دخول: ${user.email}`);
    const response = NextResponse.json({
      success: true,
        user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
   //CSRF
    response.cookies.set(
      "session_user",
      await createToken({ id: user.id, role: user.role }),
      {
        httpOnly: true,// بنمنع الحقن عن طريق كود جافا سكريبت
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",//نمنع ارسال طلبات من متصفح اخر خارجي نيابة عني
        path: "/",
        maxAge: 60 * 60 * 24,//مدة الجلسة والي هيا يوم كامل
      }
    );

    return response;
  } catch (error: any) {
    console.error("EXACT LOGIN ERROR:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
  
}