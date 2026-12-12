import { NextResponse } from "next/server";
import bcrypt from "bcrypt";
import { prisma } from "../../../../lib/prisma";

// تسجيل مريض جديد: ينشئ User (role=PATIENT) ثم Patient مرتبط به عبر userId
export async function POST(request: Request) {
  try {
    const { name, email, password, phone, age, gender, address } = await request.json();

    const ageNum = Number(age);
    if (!name?.trim() || !email?.trim() || !phone?.trim() || !["MALE", "FEMALE"].includes(gender)) {
      return NextResponse.json({ success: false, message: "يرجى تعبئة جميع الحقول المطلوبة" }, { status: 400 });
    }
    if (!Number.isInteger(ageNum) || ageNum < 0 || ageNum > 120) {
      return NextResponse.json({ success: false, message: "العمر غير صالح" }, { status: 400 });
    }
    if (typeof password !== "string" || password.length < 6) {
      return NextResponse.json({ success: false, message: "كلمة المرور يجب ألا تقل عن 6 أحرف" }, { status: 400 });
    }

    const exists = await prisma.user.findUnique({ where: { email: email.trim() } });
    if (exists) {
      return NextResponse.json({ success: false, message: "هذا البريد الإلكتروني مسجل مسبقًا" }, { status: 409 });
    }

    const hashed = await bcrypt.hash(password, 10);
    await prisma.user.create({
      data: {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password: hashed,
        role: "PATIENT",
        patient: {
          create: {
            name: name.trim(),
            phone: phone.trim(),
            age: ageNum,
            gender,
            address: address?.trim() || null,
          },
        },
      },
    });

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error("REGISTER ERROR:", error);
    return NextResponse.json({ success: false, message: "حدث خطأ في الخادم" }, { status: 500 });
  }
}
