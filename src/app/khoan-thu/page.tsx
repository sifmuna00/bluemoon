"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";

export default function KhoanThuPage() {
  const [data, setData] = useState<any>(null);
  const [thang, setThang] = useState("2026-11");
  const [tenKy, setTenKy] = useState("Tháng 11/2026");
  const [message, setMessage] = useState("");
  useEffect(() => { load(); }, []);
  async function load() { const r = await fetch("/api/khoan-thu"); if (r.ok) setData(await r.json()); }
  async function createPeriod() {
    const r = await fetch("/api/khoan-thu", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ thang, tenKy, generate: true }) });
    const d = await r.json();
    setMessage(r.ok ? `Đã tạo kỳ thu và sinh ${d.created} phiếu.` : d.error);
    load();
  }
  return (
    <AppShell>
      <div className="mb-6"><h1 className="text-2xl font-bold">Khoản thu và kỳ thu</h1><p className="mt-1 text-sm text-slate-500">Quản lý mức phí bắt buộc và sinh phiếu phải thu</p></div>
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5"><h2 className="font-semibold">Loại khoản thu</h2><div className="mt-4 space-y-3">{data?.fees?.map((fee: any) => <div key={fee.id} className="flex justify-between rounded-lg bg-slate-50 p-3"><div><p className="font-medium">{fee.ten}</p><p className="text-xs text-slate-500">{fee.ma}</p></div><strong>{new Intl.NumberFormat("vi-VN").format(fee.donGiaHienHanh)} đ/m²</strong></div>)}</div></section>
        <section className="rounded-xl border border-slate-200 bg-white p-5"><h2 className="font-semibold">Tạo kỳ thu mới</h2><div className="mt-4 space-y-3"><input value={thang} onChange={(e) => setThang(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2.5" placeholder="2026-11" /><input value={tenKy} onChange={(e) => setTenKy(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2.5" /><button onClick={createPeriod} className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white">Tạo và sinh phiếu</button>{message && <p className="rounded-lg bg-blue-50 p-3 text-sm text-blue-700">{message}</p>}</div></section>
      </div>
      <section className="mt-6 rounded-xl border border-slate-200 bg-white"><div className="border-b border-slate-100 px-5 py-4 font-semibold">Các kỳ thu</div><div className="p-5">{data?.periods?.map((period: any) => <div key={period.id} className="flex justify-between border-b border-slate-100 py-3 last:border-0"><span>{period.tenKy}</span><span className="text-sm text-slate-500">{period.phieuPhaiThu.length} phiếu - {period.trangThai === "DANG_MO" ? "Đang mở" : "Đã khóa"}</span></div>)}</div></section>
      <p className="mt-6 text-xs text-slate-400">Phạm vi v1.0: chưa hỗ trợ phí gửi xe và tiện ích điện/nước/internet. Các khoản này dành cho v2.0.</p>
    </AppShell>
  );
}
