"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { Search, X, CheckCircle2 } from "lucide-react";

const money = (value: number) => new Intl.NumberFormat("vi-VN").format(value) + " đ";

export default function ThuPhiPage() {
  const [period, setPeriod] = useState("2026-10");
  const [apartment, setApartment] = useState("A-1203");
  const [periods, setPeriods] = useState<any[]>([]);
  const [invoice, setInvoice] = useState<any>(null);
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("2026-10-25");
  const [note, setNote] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [message, setMessage] = useState("");
  const [user, setUser] = useState<any>(null);

  async function search(nextPeriod = period, nextApartment = apartment) {
    setMessage("");
    const res = await fetch(`/api/thu-phi?period=${encodeURIComponent(nextPeriod)}&apartment=${encodeURIComponent(nextApartment)}`);
    const data = await res.json();
    setInvoice(data.invoice);
    setPeriods(data.periods ?? []);
  }

  useEffect(() => {
    fetch("/api/auth/me").then((r) => r.json()).then((d) => setUser(d.user));
    search();
  }, []);

  async function pay() {
    const res = await fetch("/api/payments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phieuPhaiThuId: invoice.id, soTien: Number(amount), ngayNop: date, ghiChu: note }),
    });
    const data = await res.json();
    setConfirm(false);
    if (!res.ok) { setMessage(data.error); return; }
    setMessage(`Ghi nhận thành công. Còn nợ: ${money(data.soConNo)}`);
    setAmount("");
    await search();
  }

  async function cancelPayment(id: string) {
    const lyDoHuy = prompt("Nhập lý do hủy lần nộp:");
    if (!lyDoHuy) return;
    const res = await fetch(`/api/payments/${id}/cancel`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lyDoHuy }),
    });
    const data = await res.json();
    if (!res.ok) { setMessage(data.error); return; }
    setMessage("Đã hủy lần nộp.");
    await search();
  }

  const statusName: Record<string, string> = { CHUA_NOP: "Chưa nộp", NOP_MOT_PHAN: "Nộp một phần", DA_NOP_DU: "Đã nộp đủ" };

  return (
    <AppShell>
      <div className="mb-6"><h1 className="text-2xl font-bold">Thu phí dịch vụ</h1><p className="mt-1 text-sm text-slate-500">Tra cứu công nợ và ghi nhận khoản nộp</p></div>
      <section className="mb-6 flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <label className="text-sm font-medium text-slate-700">Kỳ thu
          <select value={period} onChange={(e) => setPeriod(e.target.value)} className="mt-1 block min-w-44 rounded-lg border border-slate-300 px-3 py-2"><option value="2026-10">Tháng 10/2026</option>{periods.filter((p) => p.thang !== "2026-10").map((p) => <option key={p.id} value={p.thang}>{p.tenKy}</option>)}</select>
        </label>
        <label className="text-sm font-medium text-slate-700">Mã căn hộ
          <input value={apartment} onChange={(e) => setApartment(e.target.value.toUpperCase())} className="mt-1 block min-w-44 rounded-lg border border-slate-300 px-3 py-2" placeholder="A-1203" />
        </label>
        <button onClick={() => search()} className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white"><Search size={17} />Tra cứu</button>
      </section>
      {message && <p className="mb-4 rounded-lg border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-700">{message}</p>}
      {invoice ? (
        <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
          <section className="rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-100 px-5 py-4"><p className="text-sm text-slate-500">Căn hộ {invoice.hoGiaDinh.canHo.maCanHo} - {invoice.hoGiaDinh.tenChuHo}</p><p className="mt-1 font-semibold">{invoice.kyThu.tenKy}</p></div>
            <div className="p-5">
              <div className="space-y-3">{invoice.chiTiet.map((item: any) => <div key={item.id} className="flex items-center justify-between text-sm"><span>{item.mucPhiKyThu.khoanThu.ten}<small className="ml-2 text-slate-400">{item.dienTichTinhPhi} m²</small></span><strong>{money(item.thanhTien)}</strong></div>)}</div>
              <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-5 text-sm sm:grid-cols-4">
                <div><p className="text-slate-500">Tổng phải thu</p><p className="mt-1 font-bold">{money(invoice.soPhaiThu)}</p></div>
                <div><p className="text-slate-500">Đã nộp</p><p className="mt-1 font-bold text-emerald-600">{money(invoice.daNop)}</p></div>
                <div><p className="text-slate-500">Còn nợ</p><p className="mt-1 font-bold text-red-600">{money(invoice.soConNo)}</p></div>
                <div><p className="text-slate-500">Trạng thái</p><p className="mt-1 font-bold">{statusName[invoice.trangThai]}</p></div>
              </div>
            </div>
          </section>
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-semibold">Ghi nhận khoản nộp</h2>
            <div className="mt-4 space-y-3">
              <label className="block text-sm text-slate-600">Số tiền nộp<input type="number" min="1" max={invoice.soConNo} value={amount} onChange={(e) => setAmount(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5" placeholder="0" /></label>
              <label className="block text-sm text-slate-600">Ngày nộp<input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5" /></label>
              <label className="block text-sm text-slate-600">Ghi chú<textarea value={note} onChange={(e) => setNote(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5" rows={2} /></label>
              <button disabled={invoice.soConNo <= 0 || !amount} onClick={() => setConfirm(true)} className="w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50">Xác nhận nộp</button>
            </div>
          </section>
          <section className="rounded-xl border border-slate-200 bg-white xl:col-span-2">
            <div className="border-b border-slate-100 px-5 py-4 font-semibold">Lịch sử nộp phí</div>
            <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-slate-500"><tr><th className="px-5 py-3">Ngày nộp</th><th>Số tiền</th><th>Ghi chú</th><th>Trạng thái</th>{user?.vaiTro === "BAN_QUAN_TRI" && <th className="px-5">Thao tác</th>}</tr></thead>
              <tbody>
                {invoice.lanNopPhi.map((payment: any) => (
                  <tr key={payment.id} className="border-t border-slate-100">
                    <td className="px-5 py-3">{new Date(payment.ngayNop).toLocaleDateString("vi-VN")}</td>
                    <td>{money(payment.soTien)}</td>
                    <td>{payment.ghiChu || "-"}</td>
                    <td>{payment.tinhTrang === "HOP_LE" ? "Hợp lệ" : "Đã hủy"}</td>
                    {user?.vaiTro === "BAN_QUAN_TRI" && <td className="px-5">{payment.tinhTrang === "HOP_LE" && <button onClick={() => cancelPayment(payment.id)} className="text-xs font-semibold text-red-600">Hủy lần nộp</button>}</td>}
                  </tr>
                ))}
              </tbody>
            </table></div>
          </section>
        </div>
      ) : <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">Không tìm thấy phiếu phải thu cho căn hộ này.</div>}
      {confirm && <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4"><div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"><div className="flex items-start justify-between"><div><h2 className="text-lg font-bold">Xác nhận khoản nộp</h2><p className="mt-1 text-sm text-slate-500">Kiểm tra thông tin trước khi ghi nhận</p></div><button onClick={() => setConfirm(false)}><X size={20} /></button></div><div className="mt-5 space-y-3 text-sm"><div className="flex justify-between"><span>Căn hộ</span><strong>{invoice.hoGiaDinh.canHo.maCanHo}</strong></div><div className="flex justify-between"><span>Số tiền nộp</span><strong>{money(Number(amount))}</strong></div><div className="flex justify-between"><span>Còn nợ sau khi nộp</span><strong className="text-blue-700">{money(Math.max(0, invoice.soConNo - Number(amount)))}</strong></div></div><button onClick={pay} className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white"><CheckCircle2 size={19} />Xác nhận ghi nhận</button></div></div>}
    </AppShell>
  );
}
