"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

type Appointment = {
  id?: string | number;
  patientName?: string;
  patient?: { name?: string; user?: { name?: string } };
  name?: string;
  date?: string;
  time?: string;
  createdAt?: string;
  status?: string;
};

export default function DoctorPage() {
  const [name, setName] = useState("Guest");
  const [email, setEmail] = useState("");
  const [spec, setSpec] = useState("General Medicine");
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState<"home" | "appointments" | "account">("home");

  const fetchDoctorData = () => {
    fetch("/api/doctor")
      .then((res) => res.json())
      .then((data) => {
        if (data && !data.error) {
          setName((data.user?.name || "Guest").replace(/^Dr\.?\s*/i, ""));
          setEmail(data.user?.email || "");
          setSpec(data.specialization || "General Medicine");
          setAppointments(data.appointments || []);
        }
      })
      .finally(() => setLoaded(true));
  };

  useEffect(() => { fetchDoctorData(); }, []);

  async function handleStatusChange(appointmentId: string | number | undefined, newStatus: string) {
    if (!appointmentId) return;
    const res = await fetch("/api/doctor", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ appointmentId, status: newStatus }),
    });
    if (res.ok) fetchDoctorData();
    else alert((await res.json()).error || "تعذر تحديث الموعد");
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    ["doctorName", "doctorEmail", "doctorSpec", "email"].forEach((k) => localStorage.removeItem(k));
    window.location.replace("/login");
  }

  if (!loaded) {
    return <p style={{ textAlign: "center", padding: 40, fontFamily: "sans-serif" }}>Loading...</p>;
  }

  const pending = appointments.filter((a) => (a.status || "Pending").toLowerCase() === "pending");
  const done = appointments.filter((a) => ["done", "completed"].includes((a.status || "").toLowerCase()));
  const displayedAppointments =
    activeTab === "appointments"
      ? appointments
      : appointments.filter((a) => !["done", "completed", "cancelled", "canceled"].includes((a.status || "").toLowerCase()));

  return (
    <div style={{ minHeight: "100vh", background: "#f0fdfa", paddingBottom: 90, fontFamily: "sans-serif", color: "#0f172a" }}>
      <div style={{ background: "#0d9488", color: "white", padding: "18px 16px 26px", borderBottomLeftRadius: 24, borderBottomRightRadius: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", maxWidth: 480, margin: "0 auto", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
            <div style={{ width: 56, height: 56, flexShrink: 0, background: "white", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30 }}>
              👨‍⚕️
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 900, fontSize: 18 }}>Welcome, Dr. {name}</div>
              <div style={{ fontSize: 14, fontWeight: 700, marginTop: 3 }}>{spec}</div>
              <div style={{ fontSize: 12, fontWeight: 600, marginTop: 2, overflow: "hidden", textOverflow: "ellipsis" }}>{email}</div>
            </div>
          </div>
          <button onClick={logout} style={{ background: "white", color: "#0f172a", border: "none", padding: "8px 12px", borderRadius: 20, fontWeight: 900, fontSize: 13, cursor: "pointer", flexShrink: 0 }}>
            Logout
          </button>
        </div>
      </div>

      <div style={{ maxWidth: 480, margin: "-14px auto 0", padding: "0 14px", display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
          <div style={card}><span style={{ fontSize: 22 }}>📅</span><b style={{ fontSize: 24 }}>{appointments.length}</b><span style={label}>Total</span></div>
          <div style={card}><span style={{ fontSize: 22 }}>⏳</span><b style={{ fontSize: 24 }}>{pending.length}</b><span style={label}>Pending</span></div>
          <div style={card}><span style={{ fontSize: 22 }}>✅</span><b style={{ fontSize: 24 }}>{done.length}</b><span style={label}>Done</span></div>
        </div>

        <Link href="/doctor/drugs" style={{ display: "block", background: "#0d9488", color: "white", textAlign: "center", padding: 14, borderRadius: 16, fontWeight: 900, fontSize: 16, textDecoration: "none" }}>
          💊 Medication Search
        </Link>

        {(activeTab === "home" || activeTab === "account") && (
          <div style={box}>
            <h3 style={{ margin: "0 0 8px", fontSize: 17, fontWeight: 900 }}>Doctor Info</h3>
            <div style={row}><span style={label}>Name</span><b>Dr. {name}</b></div>
            <div style={row}><span style={label}>Specialty</span><b>{spec}</b></div>
            <div style={row}><span style={label}>Email</span><b style={{ fontSize: 14 }}>{email}</b></div>
            <div style={{ ...row, borderBottom: "none" }}><span style={label}>Appointments</span><b>{appointments.length}</b></div>
          </div>
        )}

        {(activeTab === "home" || activeTab === "appointments") && (
          <div style={box}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 900 }}>
                {activeTab === "appointments" ? "All Appointments" : "Upcoming Appointments"}
              </h3>
              <span style={{ fontSize: 13, fontWeight: 800, background: "#e2e8f0", padding: "4px 10px", borderRadius: 20 }}>
                {displayedAppointments.length}
              </span>
            </div>

            {displayedAppointments.length === 0 ? (
              <div style={{ textAlign: "center", padding: "26px 10px 10px" }}>
                <div style={{ fontSize: 44 }}>🗓️</div>
                <p style={{ fontWeight: 900, fontSize: 17, margin: "10px 0 4px" }}>No appointments</p>
                <p style={{ fontSize: 14, fontWeight: 700, color: "#334155", margin: 0 }}>Relax, no work today 🎉</p>
              </div>
            ) : (
              displayedAppointments.map((a, i) => (
                <div key={a.id ?? i} style={{ ...row, borderBottom: i === displayedAppointments.length - 1 ? "none" : row.borderBottom }}>
                  <div>
                    <b>{a.patientName || a.patient?.user?.name || a.patient?.name || a.name || `Appointment #${a.id}`}</b>
                    <div style={{ fontSize: 13, color: "#475569", fontWeight: 700, marginTop: 2 }}>
                      <span dir="ltr">{a.date ? new Date(a.date).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }) : ""}</span>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ fontSize: 11, fontWeight: 800, background: "#e2e8f0", padding: "4px 8px", borderRadius: 12 }}>
                      {a.status || "Pending"}
                    </span>
                    {a.status === "PENDING" && (
                      <button onClick={() => handleStatusChange(a.id, "CONFIRMED")} style={{ background: "#0d9488", color: "white", border: "none", padding: "5px 10px", borderRadius: 12, fontSize: 12, fontWeight: 800, cursor: "pointer" }}>
                        Confirm
                      </button>
                    )}
                    {a.status === "CONFIRMED" && (
                      <button onClick={() => handleStatusChange(a.id, "COMPLETED")} style={{ background: "#0d9488", color: "white", border: "none", padding: "5px 10px", borderRadius: 12, fontSize: 12, fontWeight: 800, cursor: "pointer" }}>
                        Done
                      </button>
                    )}
                    {(a.status === "PENDING" || a.status === "CONFIRMED") && (
                      <button onClick={() => handleStatusChange(a.id, "CANCELLED")} style={{ background: "#fee2e2", color: "#b91c1c", border: "none", padding: "5px 10px", borderRadius: 12, fontSize: 12, fontWeight: 800, cursor: "pointer" }}>
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      <div style={{ position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 480, background: "white", borderTop: "1px solid #e2e8f0", display: "flex", justifyContent: "space-around", padding: "12px 0" }}>
        <button onClick={() => setActiveTab("home")} style={{ ...navBtn, color: activeTab === "home" ? "#0d9488" : "#0f172a", fontWeight: activeTab === "home" ? 900 : 700 }}>Home</button>
        <button onClick={() => setActiveTab("appointments")} style={{ ...navBtn, color: activeTab === "appointments" ? "#0d9488" : "#0f172a", fontWeight: activeTab === "appointments" ? 900 : 700 }}>Appointments</button>
        <button onClick={() => setActiveTab("account")} style={{ ...navBtn, color: activeTab === "account" ? "#0d9488" : "#0f172a", fontWeight: activeTab === "account" ? 900 : 700 }}>Account</button>
      </div>
    </div>
  );
}

const card = { background: "white", borderRadius: 16, padding: "16px 6px", textAlign: "center" as const, display: "flex", flexDirection: "column" as const, gap: 4, boxShadow: "0 2px 10px rgba(0,0,0,0.08)" };
const box = { background: "white", borderRadius: 16, padding: 16, boxShadow: "0 2px 10px rgba(0,0,0,0.08)" };
const row = { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, padding: "11px 0", borderBottom: "1px solid #e2e8f0", fontSize: 15 };
const label = { fontSize: 13, fontWeight: 800, color: "#0f172a" } as const;
const navBtn = { background: "none", border: "none", color: "#0f172a", fontWeight: 700, fontSize: 14, cursor: "pointer", fontFamily: "sans-serif" } as const;



