import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "W08 | Project Management API",
  description: "ระบบ API สำหรับเพิ่มและแสดงข้อมูลโครงงาน"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
