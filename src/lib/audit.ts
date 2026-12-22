import { auditService } from "./container";

export function logEvent(userId: number, action: string, details: string) {
  return auditService.log(userId, action, details);
}