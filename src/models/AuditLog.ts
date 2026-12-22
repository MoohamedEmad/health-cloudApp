import mongoose, { Schema, Document } from "mongoose";
// تعريف شكل البيانات لكل عنصر
export interface IAuditLog extends Document {
  userId: number;       
  action: string;      //اش نوع الحدث زي تسجيل دخول انشاء ...
  details: string;     
  createdAt: Date;
}
// انشاء العمدان والهيكل 
const AuditLogSchema = new Schema<IAuditLog>({
  userId: { type: Number, required: true },
  action: { type: String, required: true },
  details: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.AuditLog || mongoose.model<IAuditLog>("AuditLog", AuditLogSchema);


