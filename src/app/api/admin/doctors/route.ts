import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

// دالة نجيب كل  الدكاترة 
export async function GET() {
  try {
    const doctors = await prisma.doctor.findMany({
      include: {
        user: true, // هذه هي الـ Join: ادمج لي بيانات جدول المستخدمين المرتبط بهذا الطبيب
      },
      orderBy: { id: "desc" },
    });

    return NextResponse.json({ success: true, data: doctors });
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
    const defaultPassword = "123456"; 
    //تشفير الباسورد الافتراضي بدل تخزينه كنص 
    const hashedPassword = await bcrypt.hash(defaultPassword, 10);
// اول شئ نخزن البيانات كمستخدم 
    // 2. إنشاء المستخدم في جدول users أولاً
    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        phone,
        password: hashedPassword,
        role: "doctor",
      },
    });

    // 3. إنشاء سجل الطبيب وربطه بـ userId وتخزين التخصص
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

//حذف دكتور من خلال الاي دي تاعه 
export async function DELETE(request: Request) {
  try {
    //نمسك الاي دي من الرابط الي ارسله المستخدم للمتصفح
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ success: false, message: "معرّف الطبيب مطلوب" }, { status: 400 });
    }

    await prisma.doctor.delete({
      where: { id: Number(id) },
    });

    return NextResponse.json({ success: true, message: "تم حذف الطبيب بنجاح" });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

