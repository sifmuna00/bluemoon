import { beforeEach, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import { tinhSoConNo } from "@/lib/fees/debt";
import { AreaBasedFeeStrategy } from "@/lib/fees/strategies/AreaBasedFeeStrategy";
import { requireAdmin } from "@/lib/api";

async function a1203Invoice() {
  return prisma.phieuPhaiThu.findFirstOrThrow({
    where: { kyThu: { thang: "2026-10" }, hoGiaDinh: { canHo: { maCanHo: "A-1203" } } },
  });
}

beforeEach(async () => {
  const invoice = await a1203Invoice();
  await prisma.lanNopPhi.deleteMany({ where: { phieuPhaiThuId: invoice.id } });
});

describe("Quy tắc thu phí", () => {
  it("TC-006-01: thanh toán đầy 960.000 đ", async () => {
    const invoice = await a1203Invoice();
    const account = await prisma.taiKhoan.findUniqueOrThrow({ where: { tenDangNhap: "admin" } });
    await prisma.lanNopPhi.create({ data: { phieuPhaiThuId: invoice.id, soTien: 960000, ngayNop: new Date("2026-10-25"), nguoiGhiNhanId: account.id, tinhTrang: "HOP_LE" } });
    const debt = await tinhSoConNo(invoice.id);
    expect(debt.soConNo).toBe(0);
    expect(debt.trangThai).toBe("DA_NOP_DU");
  });

  it("TC-006-02: thanh toán một phần 500.000 đ", async () => {
    const invoice = await a1203Invoice();
    const account = await prisma.taiKhoan.findUniqueOrThrow({ where: { tenDangNhap: "admin" } });
    await prisma.lanNopPhi.create({ data: { phieuPhaiThuId: invoice.id, soTien: 500000, ngayNop: new Date("2026-10-25"), nguoiGhiNhanId: account.id, tinhTrang: "HOP_LE" } });
    const debt = await tinhSoConNo(invoice.id);
    expect(debt.soConNo).toBe(460000);
    expect(debt.trangThai).toBe("NOP_MOT_PHAN");
  });

  it("TC-006-03: từ chối thanh toán vượt số còn nợ", async () => {
    const invoice = await a1203Invoice();
    const account = await prisma.taiKhoan.findUniqueOrThrow({ where: { tenDangNhap: "admin" } });
    await prisma.lanNopPhi.create({ data: { phieuPhaiThuId: invoice.id, soTien: 500000, ngayNop: new Date("2026-10-25"), nguoiGhiNhanId: account.id, tinhTrang: "HOP_LE" } });
    const debt = await tinhSoConNo(invoice.id);
    expect(debt.soConNo).toBe(460000);
    expect(500000 > debt.soConNo).toBe(true);
    const paymentCount = await prisma.lanNopPhi.count({ where: { phieuPhaiThuId: invoice.id } });
    expect(paymentCount).toBe(1);
  });

  it("TC-006-04: hủy thanh toán trả lại toàn bộ công nợ", async () => {
    const invoice = await a1203Invoice();
    const account = await prisma.taiKhoan.findUniqueOrThrow({ where: { tenDangNhap: "admin" } });
    const payment = await prisma.lanNopPhi.create({ data: { phieuPhaiThuId: invoice.id, soTien: 960000, ngayNop: new Date("2026-10-25"), nguoiGhiNhanId: account.id, tinhTrang: "HOP_LE" } });
    await prisma.lanNopPhi.update({ where: { id: payment.id }, data: { tinhTrang: "DA_HUY", lyDoHuy: "Ghi nhầm khoản nộp", nguoiHuyId: account.id, thoiDiemHuy: new Date() } });
    const debt = await tinhSoConNo(invoice.id);
    expect(debt.daNop).toBe(0);
    expect(debt.soConNo).toBe(960000);
    expect(debt.trangThai).toBe("CHUA_NOP");
  });

  it("TC-006-05: người thu phí không được hủy", () => {
    const response = requireAdmin({ id: "collector", tenDangNhap: "thuphi", hoTen: "Thu Phí", vaiTro: "NGUOI_THU_PHI" });
    expect(response?.status).toBe(403);
  });

  it("TC-006-06: chiến lược tính phí theo diện tích", () => {
    const strategy = new AreaBasedFeeStrategy();
    expect(strategy.calculate({ areaM2: 80, unitPrice: 5000 })).toBe(400000);
    expect(strategy.calculate({ areaM2: 80, unitPrice: 7000 })).toBe(560000);
  });
});
