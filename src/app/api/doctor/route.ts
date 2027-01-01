import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { getCurrentDoctor } from "../../../lib/session";
import { logEvent } from "../../../lib/audit";

// الحالات المسموح الانتقال لها من كل حالة
const NEXT_STATUS: Record<string, string[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["COMPLETED", "CANCELLED"],
};

// بيانات الطبيب المسجل دخول ومواعيده
export async function GET() {
  try {
    const doctor = await getCurrentDoctor();
    if (!doctor) return NextResponse.json({ error: "يجب تسجيل الدخول كطبيب" }, { status: 401 });

    const appointments = await prisma.appointment.findMany({
      where: { doctorId: doctor.id },
      orderBy: { date: "asc" },
      include: { patient: { include: { user: { select: { name: true } } } } },
    });
    return NextResponse.json({ ...doctor, appointments });
  } catch (error) {
    console.error("GET DOCTOR ERROR:", error);
    return NextResponse.json({ error: "فشل جلب البيانات" }, { status: 500 });
  }
}

// تغيير حالة موعد
export async function PATCH(request: Request) {
  try {
    const doctor = await getCurrentDoctor();
    if (!doctor) return NextResponse.json({ error: "يجب تسجيل الدخول كطبيب" }, { status: 401 });

    const { appointmentId, status } = await request.json();
    const id = Number(appointmentId);
    if (!Number.isInteger(id)) return NextResponse.json({ error: "رقم الموعد غير صالح" }, { status: 400 });

    // الموعد لازم يكون تابع لنفس الطبيب
    const appointment = await prisma.appointment.findFirst({ where: { id, doctorId: doctor.id } });
    if (!appointment) return NextResponse.json({ error: "الموعد غير موجود" }, { status: 404 });
    if (!NEXT_STATUS[appointment.status]?.includes(status)) {
      return NextResponse.json({ error: "لا يمكن تغيير حالة هذا الموعد" }, { status: 400 });
    }

    await prisma.appointment.update({ where: { id }, data: { status } });
    await logEvent(doctor.userId, "APPOINTMENT_STATUS", `موعد رقم ${id}: ${status}`);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("PATCH DOCTOR ERROR:", error);
    return NextResponse.json({ error: "تعذر تحديث الموعد" }, { status: 500 });
  }
}
