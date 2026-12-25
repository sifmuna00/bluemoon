"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";

export default function CuDanPage() {
  const [data, setData] = useState<any>(null);
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({ maCanHo: "", tang: "", dienTich: "", tenChuHo: "" });
  const [message, setMessage] = useState("");
  useEffect(() => { load(); }, []);
  async function load() { const r = await fetch("/api/cudan"); if (r.ok) setData(await r.json()); }
  async function submit() {
    const r = await fetch("/api/cudan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const d = await r.json(); setMessage(r.ok ? "Đã lưu căn hộ và hộ gia đình." : d.error); if (r.ok) { setShow(false); load(); }
  }
  return (
    <AppShell>
      <div className="mb-6 flex items-center justify-between"><div><h1 className="text-2xl font-bold">Căn hộ, hộ gia đình và cư dân</h1><p className="mt-1 text-sm text-slate-500">Danh sách cư dân BlueMoon</p></div><button onClick={() => setShow(true)} className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white">Thêm căn hộ</button></div>
      {message && <p className="mb-4 rounded-lg bg-blue-50 p-3 text-sm text-blue-700">{message}</p>}
      <section className="space-y-4">{data?.households?.map((household: any) => (
        <div key={household.id} className="rounded-xl border border-slate-200 bg-white p-5"><div className="flex justify-between"><div><h2 className="font-semibold">{household.canHo.maCanHo} - {household.tenChuHo}</h2><p className="mt-1 text-sm text-slate-500">Tầng {household.canHo.tang} • {household.canHo.dienTich} m² • {household.trangThai === "DANG_O" ? "Đang ở" : household.trangThai}</p></div><span className="rounded-full bg-blue-50 px-3 py-1 text-xs text-blue-700">{household.nhanKhau.length} nhân khẩu</span></div><div className="mt-4 grid gap-2 md:grid-cols-2">{household.nhanKhau.map((resident: any) => <div key={resident.id} className="rounded-lg border border-slate-100 p-3"><p className="font-medium">{resident.hoTen}</p><p className="mt-1 text-xs text-slate-500">{resident.quanHeChuHo} • CCCD {resident.cccd} • {resident.trangThai}</p></div>)}</div></div>
      ))}</section>
      {show && <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4"><div className="w-full max-w-md rounded-2xl bg-white p-6"><h2 className="text-lg font-bold">Thêm căn hộ mới</h2><div className="mt-4 space-y-3">{(["maCanHo","tang","dienTich","tenChuHo"] as const).map((key) => <input key={key} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2.5" placeholder={{maCanHo:"Mã căn hộ",tang:"Tầng",dienTich:"Diện tích m²",tenChuHo:"Tên chủ hộ"}[key]} />)}<div className="flex gap-3"><button onClick={() => setShow(false)} className="flex-1 rounded-lg border border-slate-300 px-4 py-2.5">Hủy</button><button onClick={submit} className="flex-1 rounded-lg bg-blue-600 px-4 py-2.5 font-semibold text-white">Lưu</button></div></div></div></div>}
    </AppShell>
  );
}
