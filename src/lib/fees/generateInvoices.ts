import { prisma } from "@/lib/prisma";
import { FeeStrategyFactory } from "@/lib/fees/strategies/FeeStrategyFactory";

export async function generateInvoicesForPeriod(kyThuId: string) {
  const kyThu = await prisma.kyThu.findUnique({
    where: { id: kyThuId },
    include: { mucPhi: { include: { khoanThu: true } } },
  });
  if (!kyThu) throw new Error("KỲ_THU_KHONG_TON_TAI");

  const households = await prisma.hoGiaDinh.findMany({
    where: { trangThai: "DANG_O" },
    include: { canHo: true },
  });

  let created = 0;
  for (const household of households) {
    let soPhaiThu = 0;
    const details: Array<{ mucPhiKyThuId: string; dienTichTinhPhi: number; thanhTien: number }> = [];

    for (const mucPhi of kyThu.mucPhi) {
      const strategy = FeeStrategyFactory.getStrategy({
        ma: mucPhi.khoanThu.ma,
        loai: mucPhi.khoanThu.loai,
      });
      const thanhTien = strategy.calculate({
        areaM2: household.canHo.dienTich,
        unitPrice: mucPhi.donGiaApDung,
      });
      soPhaiThu += thanhTien;
      details.push({
        mucPhiKyThuId: mucPhi.id,
        dienTichTinhPhi: household.canHo.dienTich,
        thanhTien,
      });
    }

    const existing = await prisma.phieuPhaiThu.findUnique({
      where: {
        hoGiaDinhId_kyThuId: {
          hoGiaDinhId: household.id,
          kyThuId,
        },
      },
    });
    if (existing) continue;

    await prisma.phieuPhaiThu.create({
      data: {
        hoGiaDinhId: household.id,
        kyThuId,
        soPhaiThu,
        chiTiet: { create: details },
      },
    });
    created += 1;
  }

  return { created };
}
