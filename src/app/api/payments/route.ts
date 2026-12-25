import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireSession, zodError } from "@/lib/api";

const schema = z.object({
  phieuPhaiThuId: z.string().min(1),
  soTien: z.coerce.number().int().positive("Số tiền phải lớn hơn 0"),
  ngayNop: z.string().min(1),
  ghiChu: z.string().optional(),
});

export async function POST(request: Request) {
  const auth = await requireSession();
  if (auth.response) return auth.response;
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return zodError(parsed.error);

  try {
    const result = await prisma.$transaction(async (tx) => {
      const invoice = await tx.phieuPhaiThu.findUnique({
        where: { id: parsed.data.phieuPhaiThuId },
        include: { lanNopPhi: { where: { tinhTrang: "HOP_LE" }, select: { soTien: true } } },
      });
      if (!invoice) throw Object.assign(new Error("Phiếu phải thu không tồn tại"), { code: "PHIEU_KHONG_TON_TAI", status: 404 });

      const daNop = invoice.lanNopPhi.reduce((sum, lan) => sum + lan.soTien, 0);
      const soConNo = invoice.soPhaiThu - daNop;
      if (parsed.data.soTien > soConNo) {
        throw Object.assign(new Error("Số tiền nộp vượt quá số còn nợ"), { code: "VUOT_SO_CON_NO", status: 409 });
      }

      await tx.lanNopPhi.create({
        data: {
          phieuPhaiThuId: invoice.id,
          soTien: parsed.data.soTien,
          ngayNop: new Date(parsed.data.ngayNop),
          ghiChu: parsed.data.ghiChu,
          nguoiGhiNhanId: auth.session!.id,
          tinhTrang: "HOP_LE",
        },
      });

      const daNopSauNop = daNop + parsed.data.soTien;
      return {
        soPhaiThu: invoice.soPhaiThu,
        daNop: daNopSauNop,
        soConNo: invoice.soPhaiThu - daNopSauNop,
        trangThai: daNopSauNop === 0
          ? "CHUA_NOP"
          : daNopSauNop === invoice.soPhaiThu
            ? "DA_NOP_DU"
            : "NOP_MOT_PHAN",
      };
    });
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    const typed = error as Error & { code?: string; status?: number };
    if (typed.code) return NextResponse.json({ error: typed.message, code: typed.code }, { status: typed.status ?? 409 });
    throw error;
  }
}
