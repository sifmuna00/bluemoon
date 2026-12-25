import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/api";

export async function GET() {
  const auth = await requireSession();
  if (auth.response) return auth.response;
  const period = await prisma.kyThu.findFirst({ where: { thang: "2026-10" } });
  const [households, residents, invoices, donations, recentPayments] = await Promise.all([
    prisma.hoGiaDinh.count({ where: { trangThai: "DANG_O" } }),
    prisma.nhanKhau.count({ where: { trangThai: { in: ["THUONG_TRU", "TAM_TRU"] } } }),
    period ? prisma.phieuPhaiThu.findMany({ where: { kyThuId: period.id }, include: { lanNopPhi: { where: { tinhTrang: "HOP_LE" } } } }) : [],
    prisma.lanDongGop.aggregate({ _sum: { soTien: true } }),
    prisma.lanNopPhi.findMany({
      where: { tinhTrang: "HOP_LE" },
      include: { phieuPhaiThu: { include: { hoGiaDinh: { include: { canHo: true } }, kyThu: true } } },
      orderBy: { thoiDiemGhiNhan: "desc" },
      take: 8,
    }),
  ]);
  const totalBilled = invoices.reduce((sum, invoice) => sum + invoice.soPhaiThu, 0);
  const totalCollected = invoices.reduce(
    (sum, invoice) => sum + invoice.lanNopPhi.reduce((paid, payment) => paid + payment.soTien, 0),
    0,
  );
  return NextResponse.json({
    households,
    residents,
    totalBilled,
    totalCollected,
    remainingDebt: totalBilled - totalCollected,
    voluntaryFunds: donations._sum.soTien ?? 0,
    recentPayments,
  });
}
