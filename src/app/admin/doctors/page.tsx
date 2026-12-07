"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
export default function DoctorsAdminPage() {
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState({ name: "", specialization: "", email: "", phone: "" });

  // جلب البيانات عند تحميل صفحة الاي بي اي تاعت الدكاترة
  useEffect(() => {
    fetch("/api/admin/doctors")
      .then((res) => res.json())
      //SetDoctorsاذا جلب البيانات بنحطها في متغير 
      .then((data) => {
        if (data.success) setDoctors(data.data);
      });
  }, []);

  // إضافة دكتور
  const handleAddDoctor = async (e: React.FormEvent) => {
    //نمنع اعادة تحميل الصفحة لما نرسل الطلب 
    e.preventDefault();
    //تاعت الدكتور api نرسل البيانات الي في فورم الاضافة لل 
    const res = await fetch("/api/admin/doctors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    // عندما ينفذ الاي باي يرجع الحالة اذا نجاح او فشل مع البيانات المضافة 
    const data = await res.json();
    //  الي تعرض الدكاترة امامه doctors اذا  الحال نجاح نضيفه على مصفوفة ال 
    if (data.success) {
      setDoctors([data.data, ...doctors]);
      setForm({ name: "", specialization: "", email: "", phone: "" });
    }
  };

  // حذف طبيب
  const handleDelete = async (id: number) => {
    const res = await fetch(`/api/admin/doctors?id=${id}`, { method: "DELETE" });
    const data = await res.json();
    //من مصفوفة ال دكتور بعد حذفها من قاعدة البيانات حتى تحضف من قائمة العرض ايضا id بنشيل ال 
    if (data.success) {
      setDoctors(doctors.filter((doc: any) => doc.id !== id));
    }
  };

 return (
    <div style={{ padding: "30px", maxWidth: "1000px", margin: "0 auto", direction: "rtl", fontFamily: "Arial, sans-serif" }}>
      {/* زر العودة لوحة التحكم */}
      <div style={{ marginBottom: "20px" }}>
        <Link 
          href="/admin" 
          style={{
            display: "inline-block",
            padding: "8px 16px",
            backgroundColor: "#4b5563",
            color: "white",
            textDecoration: "none",
            borderRadius: "6px",
            fontSize: "14px",
            fontWeight: "bold"
          }}
        >
          ← العودة لوحة التحكم
        </Link>
      </div>

      <h1 style={{ fontSize: "24px", fontWeight: "bold", marginBottom: "20px", color: "#1f2937" }}>إدارة الأطباء</h1>

      {/* نموذج الإضافة */}
      <form 
        onSubmit={handleAddDoctor} 
        style={{
          backgroundColor: "#ffffff",
          padding: "20px",
          borderRadius: "8px",
          boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
          marginBottom: "30px",
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "15px",
          border: "1px solid #e5e7eb"
        }}
      >
        <input
          type="text"
          placeholder="اسم الطبيب"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          style={{ padding: "10px", borderRadius: "6px", border: "1px solid #d1d5db", fontSize: "14px" }}
          required
        />
        <input
          type="text"
          placeholder="التخصص"
          value={form.specialization}
          onChange={(e) => setForm({ ...form, specialization: e.target.value })}
          style={{ padding: "10px", borderRadius: "6px", border: "1px solid #d1d5db", fontSize: "14px" }}
          required
        />
        <input
          type="email"
          placeholder="البريد الإلكتروني"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          style={{ padding: "10px", borderRadius: "6px", border: "1px solid #d1d5db", fontSize: "14px" }}
          required
        />
        <input
          type="text"
          placeholder="رقم الهاتف"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
          style={{ padding: "10px", borderRadius: "6px", border: "1px solid #d1d5db", fontSize: "14px" }}
        />
        <button 
          type="submit" 
          style={{
            gridColumn: "span 2",
            padding: "12px",
            backgroundColor: "#0d9488",
            color: "white",
            border: "none",
            borderRadius: "6px",
            fontSize: "16px",
            fontWeight: "bold",
            cursor: "pointer"
          }}
        >
          إضافة طبيب جديد
        </button>
      </form>

      {/* جدول العرض */}
      <div style={{ backgroundColor: "#ffffff", borderRadius: "8px", boxShadow: "0 2px 4px rgba(0,0,0,0.1)", overflow: "hidden", border: "1px solid #e5e7eb" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "right" }}>
          <thead>
            <tr style={{ backgroundColor: "#f9fafb", borderBottom: "1px solid #e5e7eb", color: "#374151" }}>
              <th style={{ padding: "12px" }}>الاسم</th>
              <th style={{ padding: "12px" }}>التخصص</th>
              <th style={{ padding: "12px" }}>البريد</th>
              <th style={{ padding: "12px" }}>الهاتف</th>
              <th style={{ padding: "12px" }}>الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            {doctors.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: "center", padding: "20px", color: "#6b7280" }}>لا يوجد أطباء مسجلون حالياً</td>
              </tr>
            ) : (
              doctors.map((doc: any) => (
                <tr key={doc.id} style={{ borderBottom: "1px solid #f3f4f6" }}>
                  <td style={{ padding: "12px", color: "#1f2937", fontWeight: "500" }}>{doc.name}</td>
                  <td style={{ padding: "12px", color: "#4b5563" }}>{doc.specialization}</td>
                  <td style={{ padding: "12px", color: "#4b5563" }}>{doc.email}</td>
                  <td style={{ padding: "12px", color: "#4b5563" }}>{doc.phone || "لا يوجد"}</td>
                  <td style={{ padding: "12px" }}>
                    <button
                      onClick={() => handleDelete(doc.id)}
                      style={{
                        backgroundColor: "#ef4444",
                        color: "white",
                        border: "none",
                        padding: "6px 12px",
                        borderRadius: "4px",
                        cursor: "pointer",
                        fontSize: "13px"
                      }}
                    >
                      حذف
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}