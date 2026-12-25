import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/api";
import { tinhSoConNo } from "@/lib/fees/debt";

export async function GET(request: Request) {
  const auth = await requireSession();
  if (auth.response) return auth.response;

  const { searchParams } = new URL(request.url);
  const period = searchParams.get("period") ?? "2026-10";
  const apartment = searchParams.get("apartment")?.trim();

  const periods = await prisma.kyThu.findMany({ orderBy: { thang: "desc" } });
  let invoice = null;
  if (apartment) {
    const found = await prisma.phieuPhaiThu.findFirst({
      where: {
        kyThu: { thang: period },
        hoGiaDinh: { canHo: { maCanHo: apartment.toUpperCase() } },
      },
      include: {
        hoGiaDinh: { include: { canHo: true } },
        kyThu: true,
        chiTiet: { include: { mucPhiKyThu: { include: { khoanThu: true } } } },
        lanNopPhi: {
          include: { nguoiGhiNhan: true, nguoiHuy: true },
          orderBy: { thoiDiemGhiNhan: "desc" },
        },
      },
    });
    if (found) {
      const debt = await tinhSoConNo(found.id);
      invoice = { ...found, ...debt };
    }
  }
  return NextResponse.json({ periods, invoice });
}
