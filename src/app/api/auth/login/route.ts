import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
// CRUDE انشاء الكائن الجاهو لتعامل مع الداتا بيز وعمل 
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
    if (!user || user.password !== password) {
      return NextResponse.json(
        { success: false },
        { status: 401 }
      );
    }

    // اذا نجح تسجيل الدخول يرجع بيانات المستخدم الي دخل ايميله مع الدور تاعه
    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role, // هنا يتم تحديد الدور لتوجيه المستخدم لاحقاً
      },
    });
  } catch (error: any) {
    console.error("EXACT LOGIN ERROR:", error); // اطبع الخطأ الحقيقي هنا
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}