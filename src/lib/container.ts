import { MongoAuditRepository } from "../repositories/AuditRepository";
import { AuditService } from "../services/AuditService";

export const auditService = new AuditService(new MongoAuditRepository());