import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { getSession } from "../../../../lib/session";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "patient")
     return NextResponse.json({ success: false }, { status: 401 });

  const doctors = await prisma.doctor.findMany({
    include: { user: { select: { name: true } } },
    orderBy: { id: "asc" },
  });
  return NextResponse.json({
    success: true,
    data: doctors.map((d) => ({ id: d.id, name: d.user.name, specialization: d.specialization })),
  });
}
