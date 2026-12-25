import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireSession, requireAdmin, zodError } from "@/lib/api";

export async function GET() {
  const auth = await requireSession();
  if (auth.response) return auth.response;
  const households = await prisma.hoGiaDinh.findMany({
    include: { canHo: true, nhanKhau: { include: { bienDong: { orderBy: { ngayBienDong: "desc" } } } } },
    orderBy: { tenChuHo: "asc" },
  });
  return NextResponse.json({ households });
}

export async function POST(request: Request) {
  const auth = await requireSession();
  if (auth.response) return auth.response;
  const forbidden = requireAdmin(auth.session!);
  if (forbidden) return forbidden;
  const schema = z.object({
    maCanHo: z.string().min(2),
    tang: z.coerce.number().int(),
    dienTich: z.coerce.number().positive(),
    tenChuHo: z.string().min(3),
  });
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return zodError(parsed.error);
  const apartment = await prisma.canHo.upsert({
    where: { maCanHo: parsed.data.maCanHo.toUpperCase() },
    update: { tang: parsed.data.tang, dienTich: parsed.data.dienTich, trangThai: "DANG_SU_DUNG" },
    create: { maCanHo: parsed.data.maCanHo.toUpperCase(), tang: parsed.data.tang, dienTich: parsed.data.dienTich, trangThai: "DANG_SU_DUNG" },
  });
  await prisma.hoGiaDinh.upsert({
    where: { id: `apartment-${apartment.id}` },
    update: { tenChuHo: parsed.data.tenChuHo, trangThai: "DANG_O" },
    create: { id: `apartment-${apartment.id}`, canHoId: apartment.id, tenChuHo: parsed.data.tenChuHo, ngayChuyenDen: new Date(), trangThai: "DANG_O" },
  });
  return NextResponse.json({ success: true }, { status: 201 });
}
