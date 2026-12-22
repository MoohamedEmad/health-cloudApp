import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { getSession } from "../../../../lib/session";
import { logEvent } from "../../../../lib/audit";

// المواعيد المعلقة الي وقتها لسا ما اجا
const pendingFilter = () => ({ status: "PENDING", date: { gte: new Date() } });

export async function GET() {
  try {
    //بنجيب اجمالي عدد المواعيد وعدد المعلقة
    const totalAppointments = await prisma.appointment.count();
    const pendingCount = await prisma.appointment.count({ where: pendingFilter() });

    // بنجيب اخر خمس مواعيد وبنجيب من المرضى ثم من اليوزر الاسم فقط وكذلك الدكتور 
    const recentAppointments = await prisma.appointment.findMany({
      take: 5,
      orderBy: { id: "desc" },
      include: {
        patient: { include: { user: { select: { name: true } } } },
        doctor: { include: { user: { select: { name: true } } } },
      },
    });

    return NextResponse.json({
      success: true,
      data: { totalAppointments, pendingCount, recentAppointments },
    });
  } catch (error: any) {
    console.error("erorr in dashboared", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// تأكيد كل المواعيد المعلقة مرة واحدة
export async function PATCH() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ success: false, error: "يجب تسجيل الدخول كمدير" }, { status: 401 });
  }

  try {
    const { count } = await prisma.appointment.updateMany({
      where: pendingFilter(),
      data: { status: "CONFIRMED" },
    });
    if (count > 0) await logEvent(session.id, "CONFIRM_ALL", `تأكيد ${count} موعد`);
    return NextResponse.json({ success: true, count });
  } catch (error) {
    console.error("CONFIRM ALL ERROR:", error);
    return NextResponse.json({ success: false, error: "تعذر تأكيد المواعيد" }, { status: 500 });
  }
}