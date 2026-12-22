import type { IAuditRepository } from "../repositories/AuditRepository";

export class AuditService {
  // الخدمة بتستقبل الـ interface من برا، وما بتعرف انه MongoDB
  constructor(private readonly repository: IAuditRepository) {}

  // اذا فشل التسجيل ما بنوقف العملية الاصلية
  async log(userId: number, action: string, details: string) {
    try {
      await this.repository.save({ userId, action, details });
    } catch (error) {
      console.error("AUDIT ERROR:", error);
    }
  }

  async list(page = 1, pageSize = 10, action?: string) {
    const safePage = Math.max(1, Math.floor(page) || 1);
    const safeSize = Math.min(50, Math.max(1, Math.floor(pageSize) || 10));
    return this.repository.findPage(safePage, safeSize, action);
  }
}