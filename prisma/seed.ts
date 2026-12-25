import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";
import { AreaBasedFeeStrategy } from "../src/lib/fees/strategies/AreaBasedFeeStrategy";

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await hash("Admin@123", 12);
  const collectorPassword = await hash("ThuPhi@123", 12);

  const admin = await prisma.taiKhoan.upsert({
    where: { tenDangNhap: "admin" },
    update: {},
    create: {
      tenDangNhap: "admin",
      matKhauBam: adminPassword,
      hoTen: "Nguyễn Văn Quản Trị",
      email: "quantri@bluemoon.local",
      vaiTro: "BAN_QUAN_TRI",
    },
  });
  const collector = await prisma.taiKhoan.upsert({
    where: { tenDangNhap: "thuphi" },
    update: {},
    create: {
      tenDangNhap: "thuphi",
      matKhauBam: collectorPassword,
      hoTen: "Trần Thị Thu Phí",
      email: "thuphi@bluemoon.local",
      vaiTro: "NGUOI_THU_PHI",
    },
  });

  const apartments = [
    ["A-1203", 12, 80],
    ["A-1201", 12, 72],
    ["A-1202", 12, 76],
    ["B-0501", 5, 68],
    ["B-0502", 5, 74],
    ["C-0804", 8, 92],
    ["C-0901", 9, 105],
    ["P-3001", 30, 118],
  ] as const;
  const heads = [
    "Nguyễn Minh Hoàng",
    "Phạm Văn An",
    "Lê Thị Hương",
    "Trần Quốc Bảo",
    "Vũ Thanh Mai",
    "Đỗ Minh Tuấn",
    "Hoàng Ngọc Lan",
    "Nguyễn Hải Nam",
  ];

  const households = [];
  for (let i = 0; i < apartments.length; i++) {
    const [code, floor, area] = apartments[i];
    const apartment = await prisma.canHo.upsert({
      where: { maCanHo: code },
      update: { tang: floor, dienTich: area, trangThai: "DANG_SU_DUNG" },
      create: { maCanHo: code, tang: floor, dienTich: area, trangThai: "DANG_SU_DUNG" },
    });
    const household = await prisma.hoGiaDinh.upsert({
      where: { id: `seed-${code}` },
      update: { canHoId: apartment.id, tenChuHo: heads[i], ngayChuyenDen: new Date("2024-01-10"), trangThai: "DANG_O" },
      create: { id: `seed-${code}`, canHoId: apartment.id, tenChuHo: heads[i], ngayChuyenDen: new Date("2024-01-10"), trangThai: "DANG_O" },
    });
    households.push(household);

    const residentCount = i % 2 === 0 ? 3 : 2;
    for (let r = 0; r < residentCount; r++) {
      await prisma.nhanKhau.upsert({
        where: { id: `seed-${code}-${r + 1}` },
        update: {},
        create: {
          id: `seed-${code}-${r + 1}`,
          hoGiaDinhId: household.id,
          hoTen: r === 0 ? heads[i] : `${heads[i]} ${r === 1 ? "Gia đình" : "Thành viên"}`,
          ngaySinh: new Date(`${1980 + i + r}-0${r + 3}-15`),
          gioiTinh: r % 2 === 0 ? "NAM" : "NU",
          cccd: `MOCK${String(i + 1).padStart(2, "0")}${String(r + 1).padStart(3, "0")}`,
          quanHeChuHo: r === 0 ? "CHU_HO" : r === 1 ? "VO_CHONG" : "CON",
          trangThai: r === 2 ? "TAM_VANG" : r === 1 ? "TAM_TRU" : "THUONG_TRU",
        },
      });
    }
  }

  const serviceFee = await prisma.khoanThu.upsert({
    where: { ma: "PHI_DICH_VU" },
    update: { donGiaHienHanh: 5000 },
    create: { ma: "PHI_DICH_VU", ten: "Phí dịch vụ chung cư", loai: "BAT_BUOC_DIEN_TICH", donGiaHienHanh: 5000, moTa: "Tính theo diện tích căn hộ" },
  });
  const managementFee = await prisma.khoanThu.upsert({
    where: { ma: "PHI_QUAN_LY" },
    update: { donGiaHienHanh: 7000 },
    create: { ma: "PHI_QUAN_LY", ten: "Phí quản lý chung cư", loai: "BAT_BUOC_DIEN_TICH", donGiaHienHanh: 7000, moTa: "Tính theo diện tích căn hộ" },
  });

  const period = await prisma.kyThu.upsert({
    where: { thang: "2026-10" },
    update: { tenKy: "Tháng 10/2026", trangThai: "DANG_MO" },
    create: { thang: "2026-10", tenKy: "Tháng 10/2026", trangThai: "DANG_MO" },
  });

  const serviceRate = await prisma.mucPhiKyThu.upsert({
    where: { kyThuId_khoanThuId: { kyThuId: period.id, khoanThuId: serviceFee.id } },
    update: { donGiaApDung: 5000 },
    create: { kyThuId: period.id, khoanThuId: serviceFee.id, donGiaApDung: 5000 },
  });
  const managementRate = await prisma.mucPhiKyThu.upsert({
    where: { kyThuId_khoanThuId: { kyThuId: period.id, khoanThuId: managementFee.id } },
    update: { donGiaApDung: 7000 },
    create: { kyThuId: period.id, khoanThuId: managementFee.id, donGiaApDung: 7000 },
  });

  const strategy = new AreaBasedFeeStrategy();
  for (let i = 0; i < households.length; i++) {
    const household = await prisma.hoGiaDinh.findUnique({
      where: { id: households[i].id },
      include: { canHo: true },
    });
    if (!household) continue;
    const serviceAmount = strategy.calculate({ areaM2: household.canHo.dienTich, unitPrice: 5000 });
    const managementAmount = strategy.calculate({ areaM2: household.canHo.dienTich, unitPrice: 7000 });
    const total = serviceAmount + managementAmount;

    const invoice = await prisma.phieuPhaiThu.upsert({
      where: { hoGiaDinhId_kyThuId: { hoGiaDinhId: household.id, kyThuId: period.id } },
      update: { soPhaiThu: total },
      create: { hoGiaDinhId: household.id, kyThuId: period.id, soPhaiThu: total },
    });
    await prisma.chiTietPhaiThu.deleteMany({ where: { phieuPhaiThuId: invoice.id } });
    await prisma.chiTietPhaiThu.createMany({
      data: [
        { phieuPhaiThuId: invoice.id, mucPhiKyThuId: serviceRate.id, dienTichTinhPhi: household.canHo.dienTich, thanhTien: serviceAmount },
        { phieuPhaiThuId: invoice.id, mucPhiKyThuId: managementRate.id, dienTichTinhPhi: household.canHo.dienTich, thanhTien: managementAmount },
      ],
    });
  }

  await prisma.lanNopPhi.deleteMany({
    where: { phieuPhaiThuId: { in: (await prisma.phieuPhaiThu.findMany({ where: { kyThuId: period.id }, select: { id: true } })).map((p: { id: any; }) => p.id) } },
  });

  const seedPayments = [0, 500000, 500000, 300000, 400000, 800000, 600000];
  for (let i = 0; i < households.length; i++) {
    if (i === 0) continue;
    const invoice = await prisma.phieuPhaiThu.findUnique({
      where: { hoGiaDinhId_kyThuId: { hoGiaDinhId: households[i].id, kyThuId: period.id } },
    });
    if (!invoice) continue;
    const amount = Math.min(seedPayments[i] ?? 0, invoice.soPhaiThu);
    if (amount > 0) {
      await prisma.lanNopPhi.create({
        data: {
          phieuPhaiThuId: invoice.id,
          soTien: amount,
          ngayNop: new Date("2026-10-15"),
          ghiChu: "Thanh toán mẫu",
          nguoiGhiNhanId: i % 2 === 0 ? collector.id : admin.id,
          tinhTrang: "HOP_LE",
        },
      });
    }
  }

  const campaign1 = await prisma.dotDongGop.upsert({
    where: { id: "seed-campaign-poor" },
    update: {},
    create: { id: "seed-campaign-poor", ten: "Quỹ vì người nghèo", ngayBatDau: new Date("2026-01-01"), moTa: "Chương trình thiện nguyện năm 2026", trangThai: "DANG_MO" },
  });
  const campaign2 = await prisma.dotDongGop.upsert({
    where: { id: "seed-campaign-education" },
    update: {},
    create: { id: "seed-campaign-education", ten: "Quỹ khuyến học", ngayBatDau: new Date("2026-03-01"), moTa: "Hỗ trợ học sinh khó khăn", trangThai: "DANG_MO" },
  });

  await prisma.lanDongGop.deleteMany({ where: { dotDongGopId: { in: [campaign1.id, campaign2.id] } } });
  for (let i = 0; i < 5; i++) {
    await prisma.lanDongGop.create({
      data: {
        dotDongGopId: campaign1.id,
        hoGiaDinhId: households[i].id,
        soTien: [200000, 150000, 300000, 100000, 250000][i],
        ngayDongGop: new Date(`2026-0${i + 1}-20`),
        ghiChu: "Ủng hộ Quỹ vì người nghèo",
        nguoiGhiNhanId: collector.id,
      },
    });
  }
  for (let i = 0; i < 3; i++) {
    await prisma.lanDongGop.create({
      data: {
        dotDongGopId: campaign2.id,
        hoGiaDinhId: households[i + 1].id,
        soTien: [500000, 350000, 400000][i],
        ngayDongGop: new Date(`2026-04-0${i + 1}`),
        ghiChu: "Đóng góp Quỹ khuyến học",
        nguoiGhiNhanId: collector.id,
      },
    });
  }

  console.log("Đã seed dữ liệu BlueMoon.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
