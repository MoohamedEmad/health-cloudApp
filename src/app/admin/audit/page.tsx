"use client";
import { useState, useEffect } from "react";
import Pagination from "../../../components/Pagination";

const PAGE_SIZE = 10;

const ACTIONS: Record<string, string> = {
  LOGIN: "تسجيل دخول",
  DRUG_SEARCH: "بحث عن دواء",
};

type Log = { userId: number; userName: string; action: string; details: string; createdAt: string };

export default function AuditPage() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [action, setAction] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // بنجيب السجلات من جديد كل ما تغيرت الصفحة او الفلتر
  useEffect(() => {
    let ignore = false;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`/api/admin/audit?page=${page}&action=${action}`);
        const data = await res.json();
        if (ignore) return;
        if (data.success) {
          setLogs(data.data);
          setTotal(data.total);
        } else setError(data.error);
      } catch {
        if (!ignore) setError("حدث خطأ أثناء الاتصال بالسيرفر");
      }
      if (!ignore) setLoading(false);
    };
    load();
    return () => { ignore = true; };
  }, [page, action]);

  const cell = { padding: "12px" };

  return (
    <div style={{ padding: "20px 16px", maxWidth: "1000px", margin: "0 auto", boxSizing: "border-box", direction: "rtl", fontFamily: "Arial, sans-serif" }}>
      <h1 style={{ fontSize: "24px" }}>سجل الأحداث</h1>

      <select
        aria-label="نوع الحدث"
        value={action}
        onChange={(e) => { setAction(e.target.value); setPage(1); }}
        style={{ padding: "10px", borderRadius: "6px", border: "1px solid #d1d5db", marginBottom: "16px" }}
      >
        <option value="">كل الأحداث</option>
        {Object.entries(ACTIONS).map(([key, label]) => (
          <option key={key} value={key}>{label}</option>
        ))}
      </select>

      {error && <p style={{ color: "#c0392b" }}>{error}</p>}

      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", minWidth: "600px", borderCollapse: "collapse", textAlign: "right" }}>
          <thead>
            <tr style={{ backgroundColor: "#f9fafb", borderBottom: "1px solid #e5e7eb" }}>
              <th style={cell}>المستخدم</th>
              <th style={cell}>الحدث</th>
              <th style={cell}>التفاصيل</th>
              <th style={cell}>الوقت</th>
            </tr>
          </thead>
          <tbody>
            {logs.length === 0 ? (
              <tr>
                <td colSpan={4} style={{ padding: "20px", textAlign: "center" }}>
                  {loading ? "جاري التحميل..." : "لا توجد أحداث"}
                </td>
              </tr>
            ) : (
              logs.map((log, index) => (
                <tr key={`${log.createdAt}-${index}`} style={{ borderBottom: "1px solid #f3f4f6" }}>
                  <td style={cell}>{log.userName}</td>
                  <td style={cell}>{ACTIONS[log.action] || log.action}</td>
                  <td style={cell}>{log.details}</td>
                  <td style={cell}>{new Date(log.createdAt).toLocaleString("ar-EG")}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Pagination currentPage={page} totalItems={total} pageSize={PAGE_SIZE} onPageChange={setPage} />
    </div>
  );
}