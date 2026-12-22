"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function DoctorPage() {
  const router = useRouter();

 const [name, setName] = useState("دكتور تجريبي");
  const [email, setEmail] = useState("doctor@test.com");
  const [spec, setSpec] = useState("General Medicine");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
  const loadData = () => {
    setName(localStorage.getItem("doctorName") || "Dr_gust");
    setEmail(localStorage.getItem("doctorEmail") || "doctor@test.com");
    setSpec(localStorage.getItem("doctorSpec") || "General Medicine");
    setLoaded(true);
  };
  loadData();
}, []);

  async function logout() {
  try {
    await fetch("/api/auth/logout", { method: "POST" });
    localStorage.clear();
    router.push("/login")
  } catch {
    alert("تعذر تسجيل الخروج، حاول مرة أخرى");
  }
}

  if (!loaded) {
    return <p style={{ textAlign: "center", padding: 40, direction: "rtl" }}>جاري التحميل...</p>;
  }

  return (
    <div style={{ minHeight: "100vh", background: "#f0fdfa", direction: "rtl", paddingBottom: 90, fontFamily: "sans-serif", color: "#0f172a" }}>

      <div style={{ background: "#0d9488", color: "white", padding: "18px 16px 26px", borderBottomLeftRadius: 24, borderBottomRightRadius: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", maxWidth: 480, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 56, height: 56, background: "white", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30, flexShrink: 0 }}>👨‍⚕️</div>
            <div>
              <div style={{ fontWeight: 900, fontSize: 18, color: "white" }}>أهلا فيك، د. {name} 👋</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: "white", marginTop: 3 }}>{spec}</div>
              <div style={{ fontSize: 12, fontWeight: 600, color: "white", marginTop: 2 }}>{email}</div>
            </div>
          </div>
          <button onClick={logout} style={{ background: "white", color: "#0f172a", border: "none", padding: "8px 12px", borderRadius: 20, fontWeight: 900, fontSize: 13, cursor: "pointer", flexShrink: 0 }}>
            تسجيل خروج
          </button>
        </div>
      </div>

      <div style={{ maxWidth: 480, margin: "-14px auto 0", padding: "0 14px", display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, direction: "ltr" }}>
          <div style={card}>
            <span style={{ fontSize: 22 }}>📅</span>
            <b style={{ fontSize: 24, color: "#0f172a" }}>0</b>
            <span style={{ fontSize: 13, fontWeight: 800, color: "#0f172a" }}>إجمالي المواعيد</span>
          </div>
          <div style={card}>
            <span style={{ fontSize: 22 }}>⏳</span>
            <b style={{ fontSize: 24, color: "#0f172a" }}>0</b>
            <span style={{ fontSize: 13, fontWeight: 800, color: "#0f172a" }}>معلقة</span>
          </div>
          <div style={card}>
            <span style={{ fontSize: 22 }}>✅</span>
            <b style={{ fontSize: 24, color: "#0f172a" }}>0</b>
            <span style={{ fontSize: 13, fontWeight: 800, color: "#0f172a" }}>مكتملة</span>
          </div>
        </div>
<Link
  href="/doctor/drugs"
  style={{ display: "block", background: "#0d9488", color: "white", textAlign: "center", padding: 14, borderRadius: 16, fontWeight: 900, fontSize: 16, textDecoration: "none" }}
>
  💊 البحث عن دواء
</Link>
        <div style={box}>
          <h3 style={{ margin: "0 0 8px", fontSize: 17, fontWeight: 900, color: "#0f172a" }}>👤 بيانات الطبيب</h3>
          <div style={row}><span style={{ fontWeight: 800, color: "#0f172a", fontSize: 15 }}>الاسم</span><b style={{ color: "#0f172a", fontSize: 15 }}>{name}</b></div>
          <div style={row}><span style={{ fontWeight: 800, color: "#0f172a", fontSize: 15 }}>التخصص</span><b style={{ color: "#0f172a", fontSize: 15 }}>{spec}</b></div>
          <div style={row}><span style={{ fontWeight: 800, color: "#0f172a", fontSize: 15 }}>البريد</span><b style={{ color: "#0f172a", fontSize: 14, direction: "ltr" }}>{email}</b></div>
          <div style={{ ...row, borderBottom: "none" }}><span style={{ fontWeight: 800, color: "#0f172a", fontSize: 15 }}>المواعيد</span><b style={{ color: "#0f172a", fontSize: 15 }}>0 موعد</b></div>
        </div>

        <div style={box}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ margin: 0, fontSize: 17, fontWeight: 900, color: "#0f172a" }}>🗓️ المواعيد القادمة</h3>
            <span style={{ fontSize: 13, fontWeight: 800, color: "#0f172a", background: "#e2e8f0", padding: "4px 10px", borderRadius: 20 }}>0 موعد</span>
          </div>
          <div style={{ textAlign: "center", padding: "26px 10px 10px" }}>
            <div style={{ fontSize: 44 }}>🗓️</div>
            <p style={{ fontWeight: 900, fontSize: 17, color: "#0f172a", margin: "10px 0 4px" }}>لا يوجد مواعيد حاليا</p>
            <p style={{ fontSize: 14, fontWeight: 700, color: "#334155", margin: 0 }}>استرح، ما عندك شغل اليوم 🎉</p>
          </div>
        </div>
      </div>

      <div style={{ position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 480, background: "white", borderTop: "1px solid #e2e8f0", display: "flex", justifyContent: "space-around", padding: "12px 0", zIndex: 10 }}>
        <span style={{ color: "#0d9488", fontWeight: 900, fontSize: 14 }}>🏠 الرئيسية</span>
        <span style={{ color: "#0f172a", fontWeight: 700, fontSize: 14 }}>📅 مواعيدي</span>
        <Link href="/doctor/drugs" style={{ color: "#0f172a", fontWeight: 700, fontSize: 14, textDecoration: "none" }}>💊 الأدوية</Link>
        <span style={{ color: "#0f172a", fontWeight: 700, fontSize: 14 }}>👤 حسابي</span>
      </div>
    </div>
  );
}

const card = {
  background: "white",
  borderRadius: 16,
  padding: "16px 6px",
  textAlign: "center" as const,
  display: "flex",
  flexDirection: "column" as const,
  gap: 4,
  boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
};

const box = {
  background: "white",
  borderRadius: 16,
  padding: 16,
  boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
};

const row = {
  display: "flex",
  justifyContent: "space-between",
  padding: "11px 0",
  borderBottom: "1px solid #e2e8f0",
  fontSize: 14,
} as const;