"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    //لمنع تحديث الصفحة من اول وجديد عند ارسال طلب
    e.preventDefault();
    setError("");
// API (Auth)نرسل البيانات الى صفحة ال
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    //  الذي يرسل النتيجة نجح او فشل كذلك الحالة route تستقبل الرد من ال 
    const data = await res.json();

if (data.success) {
  if (data.user?.role === "ADMIN") {
router.push("/admin");
  } else if (data.user?.role === "PATIENT") {
    router.push("/patient");
  } else {
    router.push("/");
  }
} else {
  setError("البريد الإلكتروني أو كلمة المرور غير صحيحة");
}
  };
  return (
    <div style={{ width: "350px", margin: "100px auto", padding: "20px", border: "1px solid #ddd" }}>
      <h2 style={{ textAlign: "center", marginBottom: "20px" }}>تسجيل الدخول</h2>
{/* في حال كان في رسالة بمتغير اليرور يطبعها مع التنسيقات فقط */}
      {error && <div style={{ color: "red", marginBottom: "15px", fontSize: "14px" }}>{error}</div>}
{/*handelLoginعند اضغط على تسجيل باستدعي الدالة */}      
    <form onSubmit={handleLogin}>
        <div style={{ marginBottom: "15px" }}>
          <label style={{ display: "block", marginBottom: "5px" }}>البريد الإلكتروني</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{ width: "100%", padding: "6px" }}
            required
          />
        </div>

        <div style={{ marginBottom: "20px" }}>
          <label style={{ display: "block", marginBottom: "5px" }}>كلمة المرور</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ width: "100%", padding: "6px" }}
            required
          />
        </div>

        <button type="submit" style={{ width: "100%", padding: "10px", cursor: "pointer" }}>
          دخول
        </button>
      </form>
      <p style={{ textAlign: "center", marginTop: "15px", fontSize: "14px" }}>
        مريض جديد؟ <a href="/register" style={{ color: "#00ab89" }}>إنشاء حساب</a>
      </p>
    </div>
  );
}