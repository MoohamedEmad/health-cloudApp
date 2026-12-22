import type { Model } from "mongoose";
import connectMongo from "../lib/mongodb";
import AuditLog, { IAuditLog } from "../models/AuditLog";

export type AuditEntry = { userId: number; action: string; details: string; createdAt?: Date };


export interface IAuditRepository {
  save(entry: AuditEntry): Promise<void>;
  findPage(page: number, pageSize: number, action?: string): Promise<{ items: AuditEntry[]; total: number }>;
}


export class MongoAuditRepository implements IAuditRepository {
  private model = AuditLog as Model<IAuditLog>;

  async save(entry: AuditEntry) {
    await connectMongo();
    await new this.model(entry).save();
  }

  async findPage(page: number, pageSize: number, action?: string) {
    await connectMongo();
    const filter = action ? { action } : {};
    const [docs, total] = await Promise.all([
      this.model.find(filter).sort({ createdAt: -1 }).skip((page - 1) * pageSize).limit(pageSize),
      this.model.countDocuments(filter),
    ]);
    const items = docs.map((d) => ({
      userId: d.userId, action: d.action, details: d.details, createdAt: d.createdAt,
    }));
    return { items, total };
  }
}