import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BlueMoon - Quản lý phí chung cư",
  description: "Hệ thống quản lý phí và cư dân Chung cư BlueMoon",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
