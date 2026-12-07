"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export default function AdminDashboard() {
  const router = useRouter();
  
const handleLogout = async () => {
  try {
    // 1. مسح الكوكي من السيرفر
    await fetch("/api/auth/logout", { method: "POST" });
    
    // 2. تصفية كاش المتصفح وإعادة التوجيه الإجباري لصفحة الدخول
    window.location.replace("/login");
  } catch (error) {
    console.error("Logout failed", error);
  }
};
  return (
    <div style={{ maxWidth: "900px", margin: "40px auto", padding: "20px", fontFamily: "sans-serif" }}>
      {/* الشريط العلوي للوحة التحكم */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "2px solid #eee", paddingBottom: "15px", marginBottom: "30px" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: "24px" }}>لوحة تحكم المسؤول (Admin)</h1>
          <p style={{ margin: "5px 0 0", color: "#666", fontSize: "14px" }}>إدارة النظام الطبي، الأطباء، والمرضى</p>
        </div>
        <button 
          onClick={handleLogout}
          style={{ padding: "8px 16px", backgroundColor: "#d9534f", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}
        >
          تسجيل الخروج
        </button>
      </div>

      {/* بطاقات الأقسام الرئيسية */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "20px" }}>
        
        {/* قسم الأطباء */}
        <div style={{ padding: "20px", border: "1px solid #ffffff", borderRadius: "6px", backgroundColor: "#ffff" }}>
          <h3 style={{ marginTop: 0 }}>إدارة الأطباء</h3>
          <p style={{ color: "#555", fontSize: "14px", lineHeight: "1.5" }}>
            إضافة أطباء جدد، تحديد تخصصاتهم، وعرض قائمة الأطباء المسجلين.
          </p>
          <Link 
  href="/admin/doctors" 
  style={{
    display: "inline-block",
    marginTop: "12px",
    padding: "8px 16px",
    backgroundColor: "#00ab89",
    color: "white",
    textDecoration: "none",
    borderRadius: "6px",
    fontSize: "14px",
    fontWeight: "bold"
  }}
>
  فتح قسم الأطباء
</Link>
        </div>

        {/* قسم المرضى */}
        <div style={{ padding: "20px", border: "1px solid #ffff", borderRadius: "6px", backgroundColor: "#ffff" }}>
          <h3 style={{ marginTop: 0 }}>إدارة المرضى</h3>
          <p style={{ color: "#555", fontSize: "14px", lineHeight: "1.5" }}>
            تسجيل ملفات المرضى الجدد، متابعة بياناتهم، وتحديث سجلاتهم.
          </p>
          <Link href="/admin/patients" style={{ display: "inline-block", marginTop: "10px", padding: "8px 14px", backgroundColor: "#00ab89", color: "white", textDecoration: "none", borderRadius: "4px", fontSize: "14px" }}>
            فتح قسم المرضى
          </Link>
        </div>

        {/* قسم المواعيد */}
        <div style={{ padding: "20px", border: "1px solid #ffff", borderRadius: "6px", backgroundColor: "#ffff" }}>
          <h3 style={{ marginTop: 0 }}>إدارة المواعيد</h3>
          <p style={{ color: "#555", fontSize: "14px", lineHeight: "1.5" }}>
            مراجعة الحجوزات الطبية، تنظيم أوقات العيادات، ومتابعة الحالات.
          </p>
          <Link href="/admin/appointments" style={{ display: "inline-block", marginTop: "10px", padding: "8px 14px", backgroundColor: "#00ab89", color: "white", textDecoration: "none", borderRadius: "4px", fontSize: "14px" }}>
            فتح قسم المواعيد
          </Link>
        </div>

      </div>
    </div>
  );
}