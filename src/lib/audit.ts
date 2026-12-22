import connectMongo from "./mongodb";
import AuditLog from "../models/AuditLog";

export async function logEvent(userId: number, action: string, details: string) {
  try {
    await connectMongo();
    await new AuditLog({ userId, action, details }).save();
  } catch (error) {
    console.error("AUDIT ERROR:", error);
  }
}