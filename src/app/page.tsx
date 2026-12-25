"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { Building2, Users, ReceiptText, CircleDollarSign, Wallet, HeartHandshake } from "lucide-react";

const money = (value: number) => new Intl.NumberFormat("vi-VN").format(value) + " đ";

export default function DashboardPage() {
  const [data, setData] = useState<any>(null);
  useEffect(() => { fetch("/api/dashboard").then((r) => r.json()).then(setData); }, []);

  const cards = data ? [
    ["Hộ gia đình", data.households, Building2],
    ["Cư dân", data.residents, Users],
    ["Tổng phải thu", money(data.totalBilled), ReceiptText],
    ["Đã thu", money(data.totalCollected), CircleDollarSign],
    ["Còn nợ", money(data.remainingDebt), Wallet],
    ["Quỹ tự nguyện", money(data.voluntaryFunds), HeartHandshake],
  ] : [];

  return (
    <AppShell>
      <div className="mb-6"><h1 className="text-2xl font-bold">Tổng quan</h1><p className="mt-1 text-sm text-slate-500">Dữ liệu kỳ thu Tháng 10/2026</p></div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(([label, value, Icon]) => (
          <div key={String(label)} className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between"><p className="text-sm text-slate-500">{String(label)}</p><span className="grid h-9 w-9 place-items-center rounded-lg bg-blue-50 text-blue-600"><Icon size={18} /></span></div>
            <p className="mt-3 text-xl font-bold">{String(value)}</p>
          </div>
        ))}
      </div>
      <section className="mt-6 rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-5 py-4 font-semibold">Giao dịch gần đây</div>
        <div className="overflow-x-auto"><table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500"><tr><th className="px-5 py-3">Căn hộ</th><th>Số tiền</th><th>Ngày nộp</th><th>Trạng thái</th></tr></thead>
          <tbody>{data?.recentPayments?.map((payment: any) => (
            <tr key={payment.id} className="border-t border-slate-100"><td className="px-5 py-3 font-medium">{payment.phieuPhaiThu.hoGiaDinh.canHo.maCanHo}</td><td>{money(payment.soTien)}</td><td>{new Date(payment.ngayNop).toLocaleDateString("vi-VN")}</td><td><span className="rounded-full bg-emerald-50 px-2 py-1 text-xs text-emerald-700">Hợp lệ</span></td></tr>
          ))}</tbody>
        </table></div>
      </section>
    </AppShell>
  );
}
