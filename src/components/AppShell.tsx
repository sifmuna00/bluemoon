"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard, ReceiptText, WalletCards, HeartHandshake,
  UsersRound, CircleUserRound, LogOut, Building2,
} from "lucide-react";

const nav = [
  { href: "/", label: "Tổng quan", icon: LayoutDashboard },
  { href: "/thu-phi", label: "Thu phí", icon: ReceiptText },
  { href: "/khoan-thu", label: "Khoản thu", icon: WalletCards },
  { href: "/dong-gop", label: "Đóng góp", icon: HeartHandshake },
  { href: "/cu-dan", label: "Cư dân", icon: UsersRound },
  { href: "/tai-khoan", label: "Tài khoản", icon: CircleUserRound },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<{ hoTen: string; vaiTro: string } | null>(null);

  useEffect(() => {
    fetch("/api/auth/me").then(async (res) => {
      if (!res.ok) {
        router.replace("/login");
        return;
      }
      const data = await res.json();
      setUser(data.user);
    });
  }, [router]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
  }

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="border-r border-slate-200 bg-white px-4 py-5 lg:min-h-screen">
        <Link href="/" className="flex items-center gap-3 px-2 text-lg font-bold text-blue-700">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-600 text-white"><Building2 size={22} /></span>
          BlueMoon
        </Link>
        <nav className="mt-8 space-y-1">
          {nav.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link key={item.href} href={item.href} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${active ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-50"}`}>
                <Icon size={19} />{item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <main className="min-w-0">
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6">
          <div>
            <p className="text-xs text-slate-500">Chung cư BlueMoon</p>
            <p className="text-sm font-semibold">{user?.hoTen ?? "Đang tải..."}</p>
          </div>
          <button onClick={logout} className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50">
            <LogOut size={17} /> Đăng xuất
          </button>
        </header>
        <div className="p-6">{children}</div>
      </main>
    </div>
  );
}
