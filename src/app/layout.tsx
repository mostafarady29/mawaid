import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "مواعيد | نظام حجز وإدارة العيادات",
  description:
    "مواعيد — منصة عربية لحجز مواعيد العيادات وإدارة اليوم كاملًا: الأطباء، الأوقات المتاحة، التأكيدات والتقارير.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@300;400;500;600;700&family=Tajawal:wght@500;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-surface font-sans text-ink antialiased">{children}</body>
    </html>
  );
}
