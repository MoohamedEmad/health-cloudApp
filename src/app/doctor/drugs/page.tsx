"use client";
import { useState } from "react";
import Link from "next/link";

type Drug = { genericName: string; brandName: string | null; usage: string | null; warnings: string | null };

export default function DrugsPage() {
  const [name, setName] = useState("");
  const [drug, setDrug] = useState<Drug | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setDrug(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/doctor/drug?name=${encodeURIComponent(name)}`);
      const data = await res.json();
      if (data.success) setDrug(data.data);
      else setError(data.error);
    } catch {
      setError("حدث خطأ أثناء الاتصال بالسيرفر");
    }
    setLoading(false);
  };

  return (
    <div style={{ maxWidth: 600, margin: "0 auto", padding: "20px 16px", direction: "rtl", fontFamily: "sans-serif", color: "#0f172a" }}>
      <Link href="/doctor" style={{ color: "#0d9488" }}>← العودة للرئيسية</Link>
      <h1 style={{ fontSize: 24 }}>معلومات الأدوية</h1>

      <form onSubmit={handleSearch} style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="اسم الدواء بالإنجليزي، مثال: ibuprofen"
          required
          style={{ flex: "1 1 200px", minWidth: 0, padding: 10, border: "1px solid #ccc", borderRadius: 6, fontSize: 14 }}
        />
        <button type="submit" disabled={loading} style={{ padding: "10px 20px", background: "#0d9488", color: "white", border: "none", borderRadius: 6, cursor: "pointer" }}>
          {loading ? "جاري البحث..." : "بحث"}
        </button>
      </form>

      {error && <p style={{ color: "#c0392b" }}>{error}</p>}

      {drug && (
        <div style={{ marginTop: 20, padding: 16, border: "1px solid #e2e8f0", borderRadius: 10 }}>
          <h2 style={{ margin: 0, fontSize: 18 }} dir="ltr">{drug.genericName}</h2>
          {drug.brandName && <p dir="ltr" style={{ color: "#555" }}>{drug.brandName}</p>}
          <h3>الاستخدامات</h3>
          <p dir="ltr" style={{ lineHeight: 1.6 }}>{drug.usage || "—"}</p>
          <h3 style={{ color: "#c0392b" }}>التحذيرات</h3>
          <p dir="ltr" style={{ lineHeight: 1.6 }}>{drug.warnings || "—"}</p>
          <small style={{ color: "#666" }}>المصدر: openFDA. النص مختصر، ولا يغني عن النشرة الكاملة.</small>
        </div>
      )}
    </div>
  );
}