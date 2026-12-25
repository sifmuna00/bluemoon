import { prisma } from "@/lib/prisma";

export type TrangThaiCongNo = "CHUA_NOP" | "NOP_MOT_PHAN" | "DA_NOP_DU";

export async function tinhSoConNo(phieuPhaiThuId: string) {
  const phieu = await prisma.phieuPhaiThu.findUniqueOrThrow({
    where: { id: phieuPhaiThuId },
    select: {
      soPhaiThu: true,
      lanNopPhi: {
        where: { tinhTrang: "HOP_LE" },
        select: { soTien: true },
      },
    },
  });

  const daNop = phieu.lanNopPhi.reduce((sum, lan) => sum + lan.soTien, 0);
  const soConNo = phieu.soPhaiThu - daNop;
  const trangThai: TrangThaiCongNo =
    daNop === 0
      ? "CHUA_NOP"
      : daNop === phieu.soPhaiThu
        ? "DA_NOP_DU"
        : "NOP_MOT_PHAN";

  return { soPhaiThu: phieu.soPhaiThu, daNop, soConNo, trangThai };
}
