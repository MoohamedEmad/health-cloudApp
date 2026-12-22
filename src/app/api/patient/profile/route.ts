import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { getCurrentPatient } from "../../../../lib/session";

export async function GET() {
  const patient = await getCurrentPatient();
  if (!patient) return NextResponse.json({ success: false }, { status: 401 });

  const now = new Date();
  const [upcoming, completed, total] = await Promise.all([
    prisma.appointment.count({
      where: { patientId: patient.id, date: { gte: now }, status: { in: ["PENDING", "CONFIRMED"] } },
    }),
    prisma.appointment.count({ where: { patientId: patient.id, status: "COMPLETED" } }),
    prisma.appointment.count({ where: { patientId: patient.id } }),
  ]);
  const lastRecord = await prisma.appointment.findFirst({
    where: { patientId: patient.id, diagnosis: { not: null } },
    orderBy: { date: "desc" },
    select: { date: true },
  });

  return NextResponse.json({
    success: true,
    data: {
      id: patient.id,
      name: patient.user.name,
      email: patient.user?.email,
      phone: patient.phone,
      age: patient.age,
      gender: ["MALE", "ذكر"].includes(patient.gender) ? "MALE" : "FEMALE",
      address: patient.address,
      stats: { upcoming, completed, total, lastMedicalUpdate: lastRecord?.date ?? null },
    },
  });
}

export async function PUT(request: Request) {
  const patient = await getCurrentPatient();
  if (!patient) return NextResponse.json({ success: false }, { status: 401 });

  try {
    const { name, phone, age, gender, address } = await request.json();
    const ageNum = Number(age);
    if (!name?.trim() || !phone?.trim() || !["MALE", "FEMALE"].includes(gender) || !Number.isInteger(ageNum) || ageNum < 0 || ageNum > 120) {
      return NextResponse.json({ success: false, message: "بيانات غير صالحة" }, { status: 400 });
    }

    await prisma.$transaction([
      prisma.patient.update({
        where: { id: patient.id },
        data: { phone: phone.trim(), age: ageNum, gender: gender === "MALE" ? "ذكر" : "أنثى", address: address?.trim() || null },
      }),
      prisma.user.update({ where: { id: patient.userId! }, data: { name: name.trim(), phone: phone.trim() } }),
    ]);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("PROFILE UPDATE ERROR:", error);
    return NextResponse.json({ success: false, message: "حدث خطأ في الخادم" }, { status: 500 });
  }
}
