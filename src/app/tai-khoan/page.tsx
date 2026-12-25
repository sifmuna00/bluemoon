"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";

export default function TaiKhoanPage() {
  const [account, setAccount] = useState<any>(null);
  const [profile, setProfile] = useState({ hoTen: "", email: "" });
  const [password, setPassword] = useState({ matKhauCu: "", matKhauMoi: "" });
  const [message, setMessage] = useState("");
  useEffect(() => { fetch("/api/account").then((r) => r.json()).then((d) => { setAccount(d.account); setProfile({ hoTen: d.account?.hoTen ?? "", email: d.account?.email ?? "" }); }); }, []);
  async function saveProfile() {
    const r = await fetch("/api/account", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(profile) });
    const d = await r.json(); setMessage(r.ok ? "Đã cập nhật hồ sơ." : d.error);
  }
  async function changePassword() {
    const r = await fetch("/api/account", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(password) });
    const d = await r.json(); setMessage(r.ok ? "Đã đổi mật khẩu." : d.error); if (r.ok) setPassword({ matKhauCu: "", matKhauMoi: "" });
  }
  return (
    <AppShell>
      <div className="mb-6"><h1 className="text-2xl font-bold">Tài khoản cá nhân</h1><p className="mt-1 text-sm text-slate-500">Quản lý hồ sơ và bảo mật</p></div>
      {message && <p className="mb-4 rounded-lg bg-blue-50 p-3 text-sm text-blue-700">{message}</p>}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5"><h2 className="font-semibold">Thông tin cá nhân</h2><div className="mt-4 space-y-3"><p className="text-sm text-slate-500">Tên đăng nhập: <strong className="text-slate-800">{account?.tenDangNhap}</strong></p><input value={profile.hoTen} onChange={(e) => setProfile({ ...profile, hoTen: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2.5" placeholder="Họ tên" /><input value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2.5" placeholder="Email" /><button onClick={saveProfile} className="w-full rounded-lg bg-blue-600 px-4 py-2.5 font-semibold text-white">Lưu hồ sơ</button></div></section>
        <section className="rounded-xl border border-slate-200 bg-white p-5"><h2 className="font-semibold">Đổi mật khẩu</h2><div className="mt-4 space-y-3"><input type="password" value={password.matKhauCu} onChange={(e) => setPassword({ ...password, matKhauCu: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2.5" placeholder="Mật khẩu cũ" /><input type="password" value={password.matKhauMoi} onChange={(e) => setPassword({ ...password, matKhauMoi: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2.5" placeholder="Mật khẩu mới" /><button onClick={changePassword} className="w-full rounded-lg border border-slate-300 px-4 py-2.5 font-semibold">Đổi mật khẩu</button></div></section>
      </div>
    </AppShell>
  );
}
