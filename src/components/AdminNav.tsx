"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const sections = [
  { href: "/admin", label: "الرئيسية" },
  { href: "/admin/doctors", label: "الأطباء" },
  { href: "/admin/patients", label: "المرضى" },
  { href: "/admin/appointment", label: "المواعيد" },
  { href: "/admin/import", label: "استيراد مرضى" },
  { href: "/admin/audit", label: "سجل الأحداث" },
  { href: "/admin/settings", label: "الإعدادات" },
];

export default function AdminNav() {
  const pathname = usePathname();

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      window.location.replace("/login");
    } catch {
      alert("تعذر تسجيل الخروج، حاول مرة أخرى");
    }
  };

  return (
    <nav
      aria-label="القائمة الرئيسية"
      style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center", padding: "12px 16px", borderBottom: "2px solid #e5e7eb", fontFamily: "Arial, sans-serif" }}
    >
      {sections.map((section) => {
        const isActive = pathname === section.href;
        return (
          <Link
            key={section.href}
            href={section.href}
            aria-current={isActive ? "page" : undefined}
            style={{
              padding: "8px 14px",
              borderRadius: "6px",
              fontSize: "14px",
              textDecoration: "none",
              backgroundColor: isActive ? "#0d9488" : "#f3f4f6",
              color: isActive ? "#ffffff" : "#1f2937",
            }}
          >
            {section.label}
          </Link>
        );
      })}

      <button
        type="button"
        onClick={handleLogout}
        style={{ marginInlineStart: "auto", padding: "8px 14px", borderRadius: "6px", border: "none", fontSize: "14px", backgroundColor: "#d9534f", color: "#ffffff", cursor: "pointer" }}
      >
        تسجيل الخروج
      </button>
    </nav>
  );
}