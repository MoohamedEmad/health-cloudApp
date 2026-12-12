import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
export async function GET() {
  try {
    //بنجيب اجمالي عدد المواعيد
        const totalAppointments = await prisma.appointment.count();

    // بنجيب اخر خمس مواعيد وبنجيب من المرضى ثم من اليوزر الاسم فقط وكذلك الدكتور 
    const recentAppointments = await prisma.appointment.findMany({
      take: 5,
      orderBy: { id: "desc" },
      include: {
        patient: {
          include: {
            user: {
              select: { name: true },
            },
          },
        },
        doctor: {
          include: {
            user: {
              select: { name: true },
            },
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        totalAppointments,
        recentAppointments,
      },
    });
  } catch (error: any) {
    console.error("erorr in dashboared", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}