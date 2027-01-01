import { cookies } from "next/headers";
import { prisma } from "./prisma";
import { verifyToken } from "./token";

export async function getSession() {
  return verifyToken((await cookies()).get("session_user")?.value);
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