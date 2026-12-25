import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireSession, requireAdmin, zodError } from "@/lib/api";
import { generateInvoicesForPeriod } from "@/lib/fees/generateInvoices";

export async function GET() {
  const auth = await requireSession();
  if (auth.response) return auth.response;
  const [fees, periods] = await Promise.all([
    prisma.khoanThu.findMany({ orderBy: { ma: "asc" } }),
    prisma.kyThu.findMany({ include: { mucPhi: { include: { khoanThu: true } }, phieuPhaiThu: true }, orderBy: { thang: "desc" } }),
  ]);
  return NextResponse.json({ fees, periods });
}

export async function POST(request: Request) {
  const auth = await requireSession();
  if (auth.response) return auth.response;
  const forbidden = requireAdmin(auth.session!);
  if (forbidden) return forbidden;
  const schema = z.object({ thang: z.string().regex(/^\d{4}-\d{2}$/), tenKy: z.string().min(3), generate: z.boolean().optional() });
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return zodError(parsed.error);
  const period = await prisma.kyThu.upsert({
    where: { thang: parsed.data.thang },
    update: { tenKy: parsed.data.tenKy, trangThai: "DANG_MO" },
    create: { thang: parsed.data.thang, tenKy: parsed.data.tenKy, trangThai: "DANG_MO" },
  });
  const fees = await prisma.khoanThu.findMany();
  for (const fee of fees) {
    await prisma.mucPhiKyThu.upsert({
      where: { kyThuId_khoanThuId: { kyThuId: period.id, khoanThuId: fee.id } },
      update: { donGiaApDung: fee.donGiaHienHanh },
      create: { kyThuId: period.id, khoanThuId: fee.id, donGiaApDung: fee.donGiaHienHanh },
    });
  }
  let created = 0;
  if (parsed.data.generate) created = (await generateInvoicesForPeriod(period.id)).created;
  return NextResponse.json({ period, created }, { status: 201 });
}
