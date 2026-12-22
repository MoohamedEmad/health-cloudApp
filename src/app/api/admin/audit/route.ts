import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { getSession } from "../../../../lib/session";
import { auditService } from "../../../../lib/container";

export async function GET(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ success: false, error: "يجب تسجيل الدخول كمدير" }, { status: 401 });
  }

  try {
    const params = new URL(request.url).searchParams;
    const page = Number(params.get("page")) || 1;
    const action = params.get("action") || undefined;

    // السجلات من MongoDB
    const { items, total } = await auditService.list(page, 10, action);

    // اسماء المستخدمين من MySQL
    const users = await prisma.user.findMany({
      where: { id: { in: items.map((item) => item.userId) } },
      select: { id: true, name: true },
    });
    const names = new Map(users.map((user) => [user.id, user.name]));

    const data = items.map((item) => ({ ...item, userName: names.get(item.userId) || "مستخدم محذوف" }));
    return NextResponse.json({ success: true, data, total });
  } catch (error) {
    console.error("GET AUDIT ERROR:", error);
    return NextResponse.json({ success: false, error: "تعذر تحميل سجل الأحداث" }, { status: 500 });
  }
}