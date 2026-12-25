"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";

const money = (v: number) => new Intl.NumberFormat("vi-VN").format(v) + " đ";

export default function DongGopPage() {
  const [data, setData] = useState<any>(null);
  const [campaignId, setCampaignId] = useState("");
  const [householdId, setHouseholdId] = useState("");
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  useEffect(() => { load(); }, []);
  async function load() { const r = await fetch("/api/donations"); if (r.ok) setData(await r.json()); }
  async function submit() {
    const r = await fetch("/api/donations", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ dotDongGopId: campaignId, hoGiaDinhId: householdId, soTien: Number(amount), ngayDongGop: new Date().toISOString().slice(0, 10) }) });
    const d = await r.json(); setMessage(r.ok ? "Đã ghi nhận đóng góp." : d.error); if (r.ok) { setAmount(""); load(); }
  }
  return (
    <AppShell>
      <div className="mb-6"><h1 className="text-2xl font-bold">Quỹ đóng góp tự nguyện</h1><p className="mt-1 text-sm text-slate-500">Quản lý chiến dịch và thống kê người đóng góp</p></div>
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="space-y-4">{data?.campaigns?.map((campaign: any) => {
          const total = campaign.lanDongGop.reduce((s: number, x: any) => s + x.soTien, 0);
          const participantIds = new Set(campaign.lanDongGop.map((x: any) => x.hoGiaDinhId));
          return <div key={campaign.id} className="rounded-xl border border-slate-200 bg-white p-5"><div className="flex justify-between"><div><h2 className="font-semibold">{campaign.ten}</h2><p className="mt-1 text-sm text-slate-500">{participantIds.size}/{data.households.length} hộ tham gia</p></div><strong className="text-blue-700">{money(total)}</strong></div><div className="mt-4 border-t border-slate-100 pt-3">{campaign.lanDongGop.map((x: any) => <div key={x.id} className="flex justify-between py-1.5 text-sm"><span>{x.hoGiaDinh.tenChuHo} - {x.hoGiaDinh.canHo.maCanHo}</span><strong>{money(x.soTien)}</strong></div>)}</div></div>;
        })}</section>
        <section className="rounded-xl border border-slate-200 bg-white p-5"><h2 className="font-semibold">Ghi nhận đóng góp</h2><div className="mt-4 space-y-3"><select value={campaignId} onChange={(e) => setCampaignId(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2.5"><option value="">Chọn quỹ</option>{data?.campaigns?.map((c: any) => <option key={c.id} value={c.id}>{c.ten}</option>)}</select><select value={householdId} onChange={(e) => setHouseholdId(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2.5"><option value="">Chọn hộ gia đình</option>{data?.households?.map((h: any) => <option key={h.id} value={h.id}>{h.canHo.maCanHo} - {h.tenChuHo}</option>)}</select><input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2.5" placeholder="Số tiền" /><button onClick={submit} disabled={!campaignId || !householdId || !amount} className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white disabled:opacity-50">Ghi nhận</button>{message && <p className="text-sm text-blue-700">{message}</p>}</div></section>
      </div>
    </AppShell>
  );
}
