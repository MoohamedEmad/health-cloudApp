import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Health Cloud App",
  description: "Healthcare Management System",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
     <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
//لمنع العودة لصفحة المخزنة بلكاش عند الجوع للوراء في المتصفح بعد تسجيل الدخول 
export const dynamic = "force-dynamic";
export const revalidate = 0;
