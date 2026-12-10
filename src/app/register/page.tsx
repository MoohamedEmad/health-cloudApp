"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();
  const [f, setF] = useState({ name: "", email: "", password: "", phone: "", age: "", gender: "MALE", address: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setLoading(true);
    const res = await fetch("/api/auth/register", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f),
    });
    const data = await res.json();
    setLoading(false);
    if (data.success) router.push("/login");
    else setError(data.message || "تعذر إنشاء الحساب");
  };

  const input = { width: "100%", padding: "8px", boxSizing: "border-box" as const };
  const row = { marginBottom: "12px" };
  return (
    <div style={{ maxWidth: "380px", margin: "40px auto", padding: "20px", border: "1px solid #ddd" }}>
      <h2 style={{ textAlign: "center", marginBottom: "20px" }}>إنشاء حساب مريض</h2>
      {error && <div style={{ color: "red", marginBottom: "12px", fontSize: "14px" }}>{error}</div>}
      <form onSubmit={submit}>
        <div style={row}><label>الاسم الكامل</label><input style={input} value={f.name} onChange={set("name")} required /></div>
        <div style={row}><label>البريد الإلكتروني</label><input style={input} type="email" value={f.email} onChange={set("email")} required /></div>
        <div style={row}><label>كلمة المرور</label><input style={input} type="password" minLength={6} value={f.password} onChange={set("password")} required /></div>
        <div style={row}><label>الهاتف</label><input style={input} value={f.phone} onChange={set("phone")} required /></div>
        <div style={row}><label>العمر</label><input style={input} type="number" min={0} max={120} value={f.age} onChange={set("age")} required /></div>
        <div style={row}><label>الجنس</label>
          <select style={input} value={f.gender} onChange={set("gender")}><option value="MALE">ذكر</option><option value="FEMALE">أنثى</option></select></div>
        <div style={row}><label>العنوان (اختياري)</label><input style={input} value={f.address} onChange={set("address")} /></div>
        <button type="submit" disabled={loading} style={{ width: "100%", padding: "10px", cursor: "pointer" }}>{loading ? "جاري الإنشاء..." : "إنشاء الحساب"}</button>
      </form>
      <p style={{ textAlign: "center", marginTop: "15px", fontSize: "14px" }}>لديك حساب؟ <a href="/login" style={{ color: "#00ab89" }}>تسجيل الدخول</a></p>
    </div>
  );
}
