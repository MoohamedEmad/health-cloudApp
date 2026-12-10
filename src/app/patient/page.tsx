"use client";
import { useCallback, useEffect, useState } from "react";
import s from "./patient.module.css";

type Profile = {
  id: number; name: string; email: string; phone: string; age: number; gender: string; address: string | null;
  stats: { upcoming: number; completed: number; total: number; lastMedicalUpdate: string | null };
};
type Doctor = { id: number; name: string; specialization: string };
type Appt = { id: number; date: string; status: string; diagnosis: string | null; doctorName: string; specialization: string };

const STATUS_LABEL: Record<string, string> = {
  PENDING: "قيد الانتظار", CONFIRMED: "مؤكد", COMPLETED: "مكتمل", CANCELLED: "ملغي",
};
const PAGE_SIZE = 5;
const fmt = (d: string) => new Date(d).toLocaleString("ar", { dateStyle: "medium", timeStyle: "short" });

export default function PatientPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [appts, setAppts] = useState<Appt[]>([]);
  const [total, setTotal] = useState(0);

  // فلاتر جدول المواعيد
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [sort, setSort] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);

  // الحجز
  const [spec, setSpec] = useState("");
  const [doctorId, setDoctorId] = useState("");
  const [when, setWhen] = useState("");
  const [bookMsg, setBookMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [booking, setBooking] = useState(false);

  // تعديل الملف الشخصي
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", age: "", gender: "MALE", address: "" });
  const [profMsg, setProfMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const loadProfile = useCallback(async () => {
    const res = await fetch("/api/patient/profile");
    if (res.status === 401) return void window.location.replace("/login");
    const json = await res.json();
    if (json.success) setProfile(json.data);
  }, []);

  const loadAppts = useCallback(async () => {
    const p = new URLSearchParams({ sort, page: String(page), pageSize: String(PAGE_SIZE) });
    if (q.trim()) p.set("q", q.trim());
    if (status) p.set("status", status);
    if (from) p.set("from", from);
    if (to) p.set("to", to);
    const res = await fetch(`/api/patient/appointments?${p}`);
    const json = await res.json();
    if (json.success) { setAppts(json.data); setTotal(json.total); }
  }, [q, status, from, to, sort, page]);

  useEffect(() => { loadProfile(); fetch("/api/patient/doctors").then((r) => r.json()).then((j) => j.success && setDoctors(j.data)); }, [loadProfile]);
  useEffect(() => { loadAppts(); }, [loadAppts]);

  const specializations = [...new Set(doctors.map((d) => d.specialization))];
  const visibleDoctors = doctors.filter((d) => !spec || d.specialization === spec);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const diagnosed = appts.filter((a) => a.diagnosis);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.replace("/login");
  };

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookMsg(null); setBooking(true);
    const res = await fetch("/api/patient/appointments", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ doctorId: Number(doctorId), date: new Date(when).toISOString() }),
    });
    const json = await res.json();
    setBooking(false);
    if (json.success) {
      setBookMsg({ ok: true, text: "تم إرسال طلب الحجز بنجاح" });
      setWhen(""); setDoctorId(""); setPage(1);
      loadAppts(); loadProfile();
    } else setBookMsg({ ok: false, text: json.message || "تعذر إتمام الحجز" });
  };

  const handleCancel = async (id: number) => {
    if (!confirm("هل تريد إلغاء هذا الموعد؟")) return;
    await fetch(`/api/patient/appointments?id=${id}`, { method: "PATCH" });
    loadAppts(); loadProfile();
  };

  const startEdit = () => {
    if (!profile) return;
    setForm({ name: profile.name, phone: profile.phone, age: String(profile.age), gender: profile.gender, address: profile.address ?? "" });
    setProfMsg(null); setEditing(true);
  };

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/patient/profile", {
      method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form),
    });
    const json = await res.json();
    if (json.success) { setEditing(false); setProfMsg({ ok: true, text: "تم حفظ التعديلات" }); loadProfile(); }
    else setProfMsg({ ok: false, text: json.message || "تعذر الحفظ" });
  };

  if (!profile) return <div className={s.page}><p className={s.empty}>جاري التحميل...</p></div>;

  return (
    <div className={s.page}>
      <div className={s.top}>
        <div>
          <h1>مرحبًا، {profile.name}</h1>
          <p className={s.sub}>بوابة المريض</p>
        </div>
        <button className={s.btnGhost} onClick={handleLogout}>تسجيل الخروج</button>
      </div>

      {/* مؤشرات سريعة */}
      <div className={s.stats}>
        <div className={s.stat}><b>{profile.stats.upcoming}</b><span>مواعيد قادمة</span></div>
        <div className={s.stat}><b>{profile.stats.completed}</b><span>مواعيد مكتملة</span></div>
        <div className={s.stat}><b>{profile.stats.total}</b><span>إجمالي المواعيد</span></div>
        <div className={s.stat}>
          <b style={{ fontSize: 15, lineHeight: "34px" }}>{profile.stats.lastMedicalUpdate ? fmt(profile.stats.lastMedicalUpdate) : "—"}</b>
          <span>آخر تحديث طبي</span>
        </div>
      </div>

      {/* بيانات المريض */}
      <div className={s.card}>
        <h2>بياناتي</h2>
        {!editing ? (
          <>
            <div className={s.grid}>
              <div><small>الاسم</small><div>{profile.name}</div></div>
              <div><small>البريد الإلكتروني</small><div>{profile.email}</div></div>
              <div><small>الهاتف</small><div>{profile.phone}</div></div>
              <div><small>العمر</small><div>{profile.age}</div></div>
              <div><small>الجنس</small><div>{profile.gender === "MALE" ? "ذكر" : "أنثى"}</div></div>
              <div><small>العنوان</small><div>{profile.address || "—"}</div></div>
            </div>
            <div style={{ marginTop: 12 }}><button className={s.btnGhost} onClick={startEdit}>تعديل البيانات</button></div>
          </>
        ) : (
          <form onSubmit={saveProfile}>
            <div className={s.grid}>
              <div className={s.field}><label>الاسم</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
              <div className={s.field}><label>الهاتف</label><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required /></div>
              <div className={s.field}><label>العمر</label><input type="number" min={0} max={120} value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} required /></div>
              <div className={s.field}><label>الجنس</label>
                <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                  <option value="MALE">ذكر</option><option value="FEMALE">أنثى</option>
                </select></div>
              <div className={s.field}><label>العنوان</label><input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
            </div>
            <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
              <button className={s.btn} type="submit">حفظ</button>
              <button className={s.btnGhost} type="button" onClick={() => setEditing(false)}>إلغاء</button>
            </div>
          </form>
        )}
        {profMsg && <div className={`${s.msg} ${profMsg.ok ? s.ok : s.err}`}>{profMsg.text}</div>}
      </div>

      {/* حجز موعد */}
      <div className={s.card}>
        <h2>حجز موعد جديد</h2>
        <form onSubmit={handleBook}>
          <div className={s.grid}>
            <div className={s.field}><label>التخصص</label>
              <select value={spec} onChange={(e) => { setSpec(e.target.value); setDoctorId(""); }}>
                <option value="">كل التخصصات</option>
                {specializations.map((x) => <option key={x} value={x}>{x}</option>)}
              </select></div>
            <div className={s.field}><label>الطبيب</label>
              <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)} required>
                <option value="">اختر الطبيب</option>
                {visibleDoctors.map((d) => <option key={d.id} value={d.id}>{d.name} — {d.specialization}</option>)}
              </select></div>
            <div className={s.field}><label>التاريخ والوقت</label>
              <input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} required /></div>
          </div>
          <div style={{ marginTop: 12 }}><button className={s.btn} type="submit" disabled={booking}>{booking ? "جاري الإرسال..." : "إرسال طلب الحجز"}</button></div>
          {bookMsg && <div className={`${s.msg} ${bookMsg.ok ? s.ok : s.err}`}>{bookMsg.text}</div>}
        </form>
      </div>

      {/* جدول المواعيد */}
      <div className={s.card}>
        <h2>مواعيدي</h2>
        <div className={s.filters}>
          <div className={s.field}><input placeholder="بحث بالطبيب أو التخصص" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} /></div>
          <div className={s.field}>
            <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
              <option value="">كل الحالات</option>
              {Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select></div>
          <div className={s.field}><input type="date" value={from} onChange={(e) => { setFrom(e.target.value); setPage(1); }} title="من تاريخ" /></div>
          <div className={s.field}><input type="date" value={to} onChange={(e) => { setTo(e.target.value); setPage(1); }} title="إلى تاريخ" /></div>
          <div className={s.field}>
            <select value={sort} onChange={(e) => setSort(e.target.value as "asc" | "desc")}>
              <option value="desc">الأحدث أولًا</option><option value="asc">الأقدم أولًا</option>
            </select></div>
        </div>
        <div className={s.tableWrap}>
          <table className={s.table}>
            <thead><tr><th>الطبيب</th><th>التخصص</th><th>التاريخ والوقت</th><th>الحالة</th><th></th></tr></thead>
            <tbody>
              {appts.length === 0 && <tr><td colSpan={5} className={s.empty}>لا توجد مواعيد</td></tr>}
              {appts.map((a) => (
                <tr key={a.id}>
                  <td>{a.doctorName}</td><td>{a.specialization}</td><td>{fmt(a.date)}</td>
                  <td><span className={`${s.badge} ${s[a.status]}`}>{STATUS_LABEL[a.status] ?? a.status}</span></td>
                  <td>{["PENDING", "CONFIRMED"].includes(a.status) && <button className={s.btnDanger} onClick={() => handleCancel(a.id)}>إلغاء</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className={s.pager}>
          <button className={s.btnGhost} disabled={page <= 1} onClick={() => setPage(page - 1)}>السابق</button>
          <span>{page} / {pages}</span>
          <button className={s.btnGhost} disabled={page >= pages} onClick={() => setPage(page + 1)}>التالي</button>
        </div>
      </div>

      {/* التشخيص */}
      <div className={s.card}>
        <h2>التشخيص والسجل الطبي</h2>
        {diagnosed.length === 0 && <p className={s.empty}>لا توجد تشخيصات مسجلة بعد</p>}
        {diagnosed.map((a) => (
          <div key={a.id} className={s.diag}>
            <small>{a.doctorName} — {a.specialization} — {fmt(a.date)}</small>
            <div>{a.diagnosis}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
