import { SignJWT, jwtVerify } from "jose";

export type Session = { id: number; role: string };

function getSecret() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET غير موجود في متغيرات البيئة أو أقصر من 32 حرف");
  }
  return new TextEncoder().encode(secret);
}

// بننشئ توكن موقّع، فأي تعديل عليه بيخليه غير صالح
export async function createToken(session: Session) {
  return new SignJWT({ id: session.id, role: session.role })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("1d")
    .sign(getSecret());
}

// بنرجع بيانات الجلسة اذا التوقيع صحيح، وغير هيك null
export async function verifyToken(token?: string): Promise<Session | null> {
  if (!token) return null;
  const secret = getSecret();
  try {
    const { payload } = await jwtVerify(token, secret, { algorithms: ["HS256"] });
    if (typeof payload.id !== "number" || typeof payload.role !== "string") return null;
    return { id: payload.id, role: payload.role };
  } catch {
    return null;
  }
}
