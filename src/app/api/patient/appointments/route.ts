import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { getCurrentPatient } from "../../../../lib/session";

// مواعيد المريض الحالي فقط. فلترة: ?status= & ?from= & ?to= & ?q= ، وترتيب ?sort=asc|desc ، وتصفح ?page= & ?pageSize=
export async function GET(request: Request) {
  const patient = await getCurrentPatient();
  if (!patient) return NextResponse.json({ success: false }, { status: 401 });

  const sp = new URL(request.url).searchParams;
  const status = sp.get("status");
  const from = sp.get("from");
  const to = sp.get("to");
  const q = sp.get("q")?.trim();
  const sort = sp.get("sort") === "asc" ? "asc" : "desc";
  const page = Math.max(1, Number(sp.get("page")) || 1);
  const pageSize = Math.min(50, Math.max(1, Number(sp.get("pageSize")) || 10));

  const where: any = { patientId: patient.id };
  if (status && ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"].includes(status)) where.status = status;
  if (from || to) {
    where.date = {};
    if (from) where.date.gte = new Date(from);
    if (to) where.date.lte = new Date(`${to}T23:59:59`);
  }
  if (q) {
    where.doctor = {
      OR: [{ specialization: { contains: q } }, { user: { name: { contains: q } } }],
    };
  }

  const [total, rows] = await Promise.all([
    prisma.appointment.count({ where }),
    prisma.appointment.findMany({
      where,
      orderBy: { date: sort },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { doctor: { include: { user: { select: { name: true } } } } },
    }),
  ]);

  return NextResponse.json({
    success: true,
    total,
    page,
    pageSize,
    data: rows.map((a) => ({
      id: a.id,
      date: a.date,
      status: a.status,
      diagnosis: a.diagnosis,
      doctorName: a.doctor.user.name,
      specialization: a.doctor.specialization,
    })),
  });
}

// حجز موعد جديد
export async function POST(request: Request) {
  const patient = await getCurrentPatient();
  if (!patient) return NextResponse.json({ success: false }, { status: 401 });

  try {
    const { doctorId, date } = await request.json();
    const when = new Date(date);
    if (!Number.isInteger(Number(doctorId)) || Number.isNaN(when.getTime())) {
      return NextResponse.json({ success: false, message: "بيانات الحجز غير صالحة" }, { status: 400 });
    }
    if (when.getTime() <= Date.now()) {
      return NextResponse.json({ success: false, message: "يجب اختيار موعد في المستقبل" }, { status: 400 });
    }

    const doctor = await prisma.doctor.findUnique({ where: { id: Number(doctorId) } });
    if (!doctor) return NextResponse.json({ success: false, message: "الطبيب غير موجود" }, { status: 404 });

    // منع حجز نفس الطبيب في نفس الوقت (خانة 30 دقيقة)
    const slot = 30 * 60 * 1000;
    const clash = await prisma.appointment.findFirst({
      where: {
        doctorId: doctor.id,
        status: { not: "CANCELLED" },
        date: { gt: new Date(when.getTime() - slot), lt: new Date(when.getTime() + slot) },
      },
    });
    if (clash) {
      return NextResponse.json({ success: false, message: "هذا الوقت محجوز لدى الطبيب، اختر وقتًا آخر" }, { status: 409 });
    }

    const appt = await prisma.appointment.create({
      data: { doctorId: doctor.id, patientId: patient.id, date: when, status: "PENDING" },
    });
    return NextResponse.json({ success: true, data: { id: appt.id } }, { status: 201 });
  } catch (error) {
    console.error("BOOKING ERROR:", error);
    return NextResponse.json({ success: false, message: "حدث خطأ في الخادم" }, { status: 500 });
  }
}

// إلغاء موعد: PATCH ?id=
export async function PATCH(request: Request) {
  const patient = await getCurrentPatient();
  if (!patient) return NextResponse.json({ success: false }, { status: 401 });

  const id = Number(new URL(request.url).searchParams.get("id"));
  const appt = await prisma.appointment.findFirst({ where: { id, patientId: patient.id } });
  if (!appt) return NextResponse.json({ success: false, message: "الموعد غير موجود" }, { status: 404 });
  if (!["PENDING", "CONFIRMED"].includes(appt.status)) {
    return NextResponse.json({ success: false, message: "لا يمكن إلغاء هذا الموعد" }, { status: 400 });
  }
  await prisma.appointment.update({ where: { id }, data: { status: "CANCELLED" } });
  return NextResponse.json({ success: true });
}
