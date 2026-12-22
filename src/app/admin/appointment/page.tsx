"use client";
import { useState, useEffect } from "react";
import Pagination from "../../../components/Pagination";

const PAGE_SIZE = 5;

export default function AdminDashboardPage() {
  const [totalAppointments, setTotalAppointments] = useState(0);
  const [appointments, setAppointments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pendingCount, setPendingCount] = useState(0);
  const [message, setMessage] = useState("");
  const [page, setPage] = useState(1);

  const paginatedAppointments = appointments.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  // بنجيب اخر خمس مواعيد والتوتال وعدد المعلقة
  const loadAppointments = async () => {
    try {
      const res = await fetch("/api/admin/appointment");
      const data = await res.json();
      if (data.success) {
        setTotalAppointments(data.data.totalAppointments);
        setPendingCount(data.data.pendingCount);
        setAppointments(data.data.recentAppointments);
      } else setMessage("تعذر تحميل المواعيد");
    } catch {
      setMessage("حدث خطأ أثناء الاتصال بالسيرفر");
    }
    setIsLoading(false);
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  // تأكيد كل المواعيد المعلقة مرة واحدة
  const handleConfirmAll = async () => {
    if (!window.confirm(`هل تريد تأكيد ${pendingCount} موعد؟`)) return;
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/appointment", { method: "PATCH" });
      const data = await res.json();
      setMessage(data.success ? `تم تأكيد ${data.count} موعد` : data.error);
      await loadAppointments();
    } catch {
      setMessage("حدث خطأ أثناء الاتصال بالسيرفر");
      setIsLoading(false);
    }
  };

  const renderStatus = (status: string) => {
    switch (status?.toLowerCase()) {
      case "confirmed":
        return <span style={{ color: "#1a61fa", fontWeight: "bold" }}>مؤكدة</span>;
      case "completed":
        return <span style={{ color: "#16a34a", fontWeight: "bold" }}>مكتملة</span>;
      case "cancelled":
        return <span style={{ color: "#dc2626", fontWeight: "bold" }}>ملغاة</span>;
      case "pending":
      default:
        return <span style={{ color: "#e3ed29", fontWeight: "bold" }}>قيد الانتظار</span>;
    }
  };

  return (
    <div style={{ padding: "20px 16px", width: "100%", boxSizing: "border-box", overflowX: "clip", direction: "rtl" }}>
      <h1 style={{ fontSize: "24px", fontWeight: "bold", marginBottom: "20px" }}>
        لوحة تحكم المدير
      </h1>

      <div
        style={{
          backgroundColor: "#2563eb",
          color: "#fff",
          padding: "20px",
          borderRadius: "10px",
          width: "100%",
          maxWidth: "250px",
          boxSizing: "border-box",
          marginBottom: "24px",
        }}
      >
        <h2 style={{ fontSize: "32px", fontWeight: "bold", margin: 0 }}>
          {totalAppointments}
        </h2>
        <p style={{ margin: "6px 0 0" }}>إجمالي المواعيد</p>
      </div>

      <button
        type="button"
        onClick={handleConfirmAll}
        disabled={isLoading || pendingCount === 0}
        style={{
          padding: "10px 18px",
          backgroundColor: isLoading || pendingCount === 0 ? "#9ca3af" : "#16a34a",
          color: "white",
          border: "none",
          borderRadius: "6px",
          fontSize: "14px",
          marginBottom: "16px",
          cursor: "pointer",
        }}
      >
        تأكيد كل المواعيد المعلقة ({pendingCount})
      </button>
      {message && <p style={{ fontWeight: "bold" }}>{message}</p>}

      <div style={{ backgroundColor: "#fff", borderRadius: "10px", padding: "16px", border: "1px solid #e5e7eb", width: "100%", boxSizing: "border-box" }}>
        <h2 style={{ fontSize: "18px", fontWeight: "bold", marginBottom: "12px" }}>
          آخر 5 مواعيد
        </h2>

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
              <tr style={{ borderBottom: "1px solid #e5e7eb", backgroundColor: "#f9fafb" }}>
                <th style={{ padding: "12px" }}>المريض</th>
                <th style={{ padding: "12px" }}>الطبيب</th>
                <th style={{ padding: "12px" }}>التاريخ</th>
                <th style={{ padding: "12px" }}>الحالة</th>
              </tr>
            </thead>
            <tbody>
              {paginatedAppointments.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ padding: "16px", textAlign: "center" }}>
                    لا توجد مواعيد
                  </td>
                </tr>
              ) : (
                paginatedAppointments.map((app: any) => (
                  <tr key={app.id} style={{ borderBottom: "1px solid #f3f4f6" }}>
                    <td style={{ padding: "12px" }}>{app.patient?.user?.name || "لا يوجد"}</td>
                    <td style={{ padding: "12px" }}>{app.doctor?.user?.name || "لا يوجد"}</td>
                    <td style={{ padding: "12px" }}>
                      {new Date(app.date).toLocaleDateString("ar-EG")}
                    </td>
                    <td style={{ padding: "12px" }}>{renderStatus(app.status)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={page}
          totalItems={appointments.length}
          pageSize={PAGE_SIZE}
          onPageChange={(newPage) => setPage(newPage)}
        />
      </div>
    </div>
  );
}