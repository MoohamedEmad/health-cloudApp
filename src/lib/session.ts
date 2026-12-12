import { cookies } from "next/headers";
import { prisma } from "./prisma";

export type Session = { id: number; role: string };

export async function getSession(): Promise<Session | null> {
  const raw = (await cookies()).get("session_user")?.value;
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed?.id !== "number" || typeof parsed?.role !== "string") return null;
    return { id: parsed.id, role: parsed.role };
  } catch {
    return null;
  }
}

export async function getCurrentPatient() {
  const session = await getSession();
  if (!session || session.role !== "patient") return null;
  return prisma.patient.findUnique({
    where: { userId: session.id },
    include: { user: { select: { email: true, name: true, phone: true } } },
  });
}
export async function getCurrentDoctor() {
  const session = await getSession();
  if (!session || session.role !== "doctor") return null;
  return prisma.doctor.findUnique({
    where: { userId: session.id },
    include: { user: { select: { email: true, name: true, phone: true } } },
  });
}