"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import Pagination from "../../../components/Pagination";

const PAGE_SIZE = 5;

export default function PatientsAdminPage() {
  const [patients, setPatients] = useState<any[]>([]);
  const [form, setForm] = useState({ name: "", email: "", phone: "", age: "", gender: "ذكر" });
  const [page, setPage] = useState(1);

  const paginatedPatients = patients.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  useEffect(() => {
    if (page > 1 && paginatedPatients.length === 0) {
      setPage((prev) => prev - 1);
    }
  }, [paginatedPatients.length, page]);

  useEffect(() => {
    fetch("/api/admin/patients")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setPatients(data.data);
      });
  }, []);

  const handleAddPatient = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/patients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (data.success) {
      setPatients((prev) => [data.data, ...prev]);
      setPage(1);
      setForm({ name: "", email: "", phone: "", age: "", gender: "ذكر" });
    }
  };

  const handleDelete = async (patientId: number) => {
    try {
      const res = await fetch(`/api/admin/patients?id=${patientId}`, {
        method: "DELETE",
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setPatients((prev: any[]) => prev.filter((p) => p.id !== patientId));
      } else {
        alert(data.error || "تعذر حذف المريض");
      }
    } catch (error) {
      console.error("DELETE ERROR:", error);
      alert("حدث خطأ أثناء الاتصال بالسيرفر");
    }
  };

  const fieldStyle: React.CSSProperties = {
    width: "100%",
    minWidth: 0,
    boxSizing: "border-box",
    padding: "10px",
    borderRadius: "6px",
    border: "1px solid #d1d5db",
    fontSize: "14px",
  };

  return (
    <div
      style={{
        padding: "20px 16px",
        maxWidth: "1000px",
        width: "100%",
        boxSizing: "border-box",
        overflowX: "clip",
        margin: "0 auto",
        direction: "rtl",
        fontFamily: "Arial, sans-serif",
      }}
    >
      {/* زر الرجوع للوحة التحكم */}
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
            fontWeight: "bold",
          }}
        >
          ← العودة لوحة التحكم
        </Link>
      </div>

      <h1 style={{ fontSize: "24px", fontWeight: "bold", marginBottom: "20px", color: "#1f2937" }}>
        إدارة المرضى
      </h1>

      {/* نموذج الإضافة */}
      <form
        onSubmit={handleAddPatient}
        style={{
          backgroundColor: "#ffffff",
          padding: "16px",
          borderRadius: "8px",
          boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
          marginBottom: "30px",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "12px",
          border: "1px solid #e5e7eb",
          width: "100%",
          boxSizing: "border-box",
        }}
      >
        <input
          type="text"
          placeholder="اسم المريض"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          style={fieldStyle}
          required
        />
        <input
          type="email"
          placeholder="البريد الإلكتروني"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          style={fieldStyle}
          required
        />
        <input
          type="text"
          placeholder="رقم الهاتف"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
          style={fieldStyle}
        />
        <input
          type="number"
          placeholder="العمر"
          value={form.age}
          onChange={(e) => setForm({ ...form, age: e.target.value })}
          style={fieldStyle}
        />
        <select
          value={form.gender}
          onChange={(e) => setForm({ ...form, gender: e.target.value })}
          style={{
            ...fieldStyle,
            gridColumn: "1 / -1",
            backgroundColor: "#ffffff",
          }}
        >
          <option value="ذكر">ذكر</option>
          <option value="أنثى">أنثى</option>
        </select>
        <button
          type="submit"
          style={{
            gridColumn: "1 / -1",
            width: "100%",
            boxSizing: "border-box",
            padding: "12px",
            backgroundColor: "#0d9488",
            color: "white",
            border: "none",
            borderRadius: "6px",
            fontSize: "16px",
            fontWeight: "bold",
            cursor: "pointer",
          }}
        >
          إضافة مريض جديد
        </button>
      </form>

      {/* جدول العرض */}
      <div
        style={{
          backgroundColor: "#ffffff",
          borderRadius: "8px",
          boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
          overflow: "visible",
          border: "1px solid #e5e7eb",
          width: "100%",
          boxSizing: "border-box",
        }}
      >
        <div style={{ width: "100%", overflowX: "auto" }}>
          <table
            style={{
              width: "100%",
              minWidth: "600px",
              borderCollapse: "collapse",
              textAlign: "right",
            }}
          >
            <thead>
              <tr style={{ backgroundColor: "#f9fafb", borderBottom: "1px solid #e5e7eb", color: "#374151" }}>
                <th style={{ padding: "12px" }}>الاسم</th>
                <th style={{ padding: "12px" }}>البريد</th>
                <th style={{ padding: "12px" }}>الهاتف</th>
                <th style={{ padding: "12px" }}>العمر</th>
                <th style={{ padding: "12px" }}>الجنس</th>
                <th style={{ padding: "12px" }}>الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {paginatedPatients.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", padding: "20px", color: "#6b7280" }}>
                    لا يوجد مرضى مسجلون حالياً
                  </td>
                </tr>
              ) : (
                paginatedPatients.map((pat: any) => (
                  <tr key={pat.id} style={{ borderBottom: "1px solid #f3f4f6" }}>
                    <td style={{ padding: "12px" }}>{pat.user?.name || pat.name || "-"}</td>
                    <td style={{ padding: "12px" }}>{pat.user?.email || pat.email || "-"}</td>
                    <td style={{ padding: "12px", color: "#4b5563" }}>{pat.phone || "لا يوجد"}</td>
                    <td style={{ padding: "12px", color: "#4b5563" }}>{pat.age || "لا يوجد"}</td>
                    <td style={{ padding: "12px", color: "#4b5563" }}>{pat.gender || "لا يوجد"}</td>
                    <td style={{ padding: "12px" }}>
                      <button
                        onClick={() => handleDelete(pat.id)}
                        style={{
                          backgroundColor: "#ef4444",
                          color: "white",
                          border: "none",
                          padding: "6px 12px",
                          borderRadius: "4px",
                          cursor: "pointer",
                          fontSize: "13px",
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

        <Pagination
          currentPage={page}
          totalItems={patients.length}
          pageSize={PAGE_SIZE}
          onPageChange={(newPage) => setPage(newPage)}
        />
      </div>
    </div>
  );
}