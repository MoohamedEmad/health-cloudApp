import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

//   دالة نجيب كل  الدكاترة عشان نعرضهم فيصفحة الدكتور  
export async function GET() {
  try {
    const doctors = await prisma.doctor.findMany({
      include: {
        user: { select: { name: true, email: true, phone: true } }, 
      },
      orderBy: { id: "desc" },
    });


const data = doctors.map((doctor) => ({ ...doctor, ...doctor.user, id: doctor.id }));
return NextResponse.json({ success: true, data });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
//إضافة طبيب جديد 
export async function POST(request: Request) {
  try {
    //نمسك البيانات المرسلة الي قام المستخدم بادخالها في النموذج 
    const body = await request.json();
    const { name, specialization, email, phone } = body;
    // نخلي الاليميل والاسم ضروري
        if (!name || !email) {
      return NextResponse.json(
        { success: false, error: "الاسم والبريد الإلكتروني مطلوبان" },
        { status: 400 }
      );
    }
    //اذا كان الايميل موجود انخليه يرفض الاضافة 
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
          return NextResponse.json(
            { success: false, error: "البريد الإلكتروني مسجل مسبقاً" },
            { status: 409 }
          );
        }
    const defaultPassword = "123456"; 
    //تشفير الباسورد الافتراضي بدل تخزينه كنص 
    const hashedPassword = await bcrypt.hash(defaultPassword, 10);
// بلاول بنخزن البيانات كمستخدم 
    
    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        phone,
        password: hashedPassword,
        role: "doctor",
      },
    });
//بنخزن التخصص في حدول الدكتور 
    const newDoctor = await prisma.doctor.create({
      data: {
        userId: newUser.id,
        specialization,
      },
    });
//
return NextResponse.json({ success: true, data: { ...newDoctor, name, email, phone } }, { status: 201 });
  } catch (error: any) {
  console.error("API ERROR:", error); // <-- طباعة الخطأ في الـ terminal الداكنة لدسّ الكود
  return NextResponse.json({ success: false, error: error.message }, { status: 500 });
}
}
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);//تاعت الدكتورpage نمسك الاي دي من الراب المرسل في دالة الحذف في 
    const id = Number(searchParams.get("id"));

    if (!id) {
      return NextResponse.json(
        { success: false, error: "معرّف الطبيب مطلوب" },
        { status: 400 }
      );
    }
//اذا موجود الاي دي بالرابط نفحص هل العنصر موجود في قاعدة البيانات اول 
    const doctor = await prisma.doctor.findUnique({
      where: { id },
    });

    if (!doctor) {
      return NextResponse.json(
        { success: false, error: "الطبيب غير موجود" },
        { status: 404 }
      );
    }
// نحذف العنصر من الجدول اليوزر 
    await prisma.user.delete({
      where: { id: doctor.userId },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("DELETE DOCTORS ERROR:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
