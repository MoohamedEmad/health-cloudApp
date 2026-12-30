import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { cookies } from "next/headers";

const prisma = new PrismaClient();

export async function GET() {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("session_user")?.value;

    if (!sessionCookie) {
      return NextResponse.json({ error: "غير مسجل الدخول" }, { status: 401 });
    }

    const session = JSON.parse(sessionCookie);

    const doctor = await prisma.doctor.findUnique({
      where: { userId: Number(session.id) },
      include: {
        user: true,
        appointments: true,
      },
    });

    if (!doctor) {
      return NextResponse.json({ error: "لم يتم العثور على سجل الطبيب" }, { status: 404 });
    }

    return NextResponse.json(doctor);
  } catch (error) {
    return NextResponse.json({ error: "فشل جلب البيانات" }, { status: 500 });
  }
}
