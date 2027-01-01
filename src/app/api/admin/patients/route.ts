import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import bcrypt from "bcrypt";
import nodemailer from "nodemailer";

export async function GET() {
  try {
    const patients = await prisma.patient.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            role: true,
            createdAt: true,
          },
        },
      },
      orderBy: { id: "desc" },
    });

    return NextResponse.json({ success: true, data: patients });
  } catch (error: any) {
    console.error("GET PATIENTS ERROR:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, phone, age, gender } = body;

    if (!name || !email) {
      return NextResponse.json(
        { success: false, error: "الاسم والبريد الإلكتروني مطلوبان" },
        { status: 400 }
      );
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return NextResponse.json(
        { success: false, error: "البريد الإلكتروني مسجل مسبقاً" },
        { status: 409 }
      );
    }

    const defaultPassword = "123456";
    const hashedPassword = await bcrypt.hash(defaultPassword, 10);

    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        phone: phone || "",
        password: hashedPassword,
        role: "patient",
      },
    });

    const createdPatient = await prisma.patient.create({
      data: {
        userId: newUser.id,
        age: age ? Number(age) : 0,
        gender: gender || "",
        phone: phone || "",
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            role: true,
            createdAt: true,
          },
        },
      },
    });

    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      const transporter = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 587,
        secure: false,
        connectionTimeout: 8000,
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });

      // بنستنى الارسال، لانه الاستضافة بتوقف الطلب بعد الرد
      await transporter
        .sendMail({
          from: `"نظام العيادة" <${process.env.EMAIL_USER}>`,
          to: email,
          subject: "بيانات الدخول الخاصة بك في النظام",
          html: `
            <div dir="rtl" style="font-family: Arial, sans-serif; padding: 20px;">
              <h2>مرحباً بك ${name}</h2>
              <p>تم إنشاء حسابك كمريض بنجاح. يمكنك تسجيل الدخول باستخدام البيانات التالية:</p>
              <p><strong>البريد الإلكتروني:</strong> ${email}</p>
              <p><strong>كلمة المرور:</strong> ${defaultPassword}</p>
            </div>
          `,
        })
        .catch((mailError) => {
          console.error("EMAIL SEND ERROR:", mailError);
        });
    }

    return NextResponse.json(
      { success: true, data: createdPatient },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("POST PATIENTS ERROR:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = Number(searchParams.get("id"));

    if (!id) {
      return NextResponse.json(
        { success: false, error: "معرّف المريض مطلوب" },
        { status: 400 }
      );
    }

    const patient = await prisma.patient.findUnique({
      where: { id },
    });

    if (!patient) {
      return NextResponse.json(
        { success: false, error: "المريض غير موجود" },
        { status: 404 }
      );
    }

    await prisma.$transaction([
      prisma.appointment.deleteMany({ where: { patientId: patient.id } }),
      prisma.patient.delete({ where: { id: patient.id } }),
      prisma.user.delete({ where: { id: patient.userId } }),
    ]);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("DELETE PATIENTS ERROR:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}