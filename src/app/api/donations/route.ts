import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireSession, zodError } from "@/lib/api";

const contributionSchema = z.object({
  dotDongGopId: z.string().min(1),
  hoGiaDinhId: z.string().min(1),
  soTien: z.coerce.number().int().positive("Số tiền phải lớn hơn 0"),
  ngayDongGop: z.string().min(1),
  ghiChu: z.string().optional(),
});

export async function GET() {
  const auth = await requireSession();
  if (auth.response) return auth.response;
  const campaigns = await prisma.dotDongGop.findMany({
    include: {
      lanDongGop: { include: { hoGiaDinh: { include: { canHo: true } } } },
    },
    orderBy: { ngayBatDau: "desc" },
  });
  const households = await prisma.hoGiaDinh.findMany({ include: { canHo: true }, orderBy: { tenChuHo: "asc" } });
  return NextResponse.json({ campaigns, households });
}

export async function POST(request: Request) {
  const auth = await requireSession();
  if (auth.response) return auth.response;
  const parsed = contributionSchema.safeParse(await request.json());
  if (!parsed.success) return zodError(parsed.error);
  await prisma.lanDongGop.create({
    data: {
      ...parsed.data,
      ngayDongGop: new Date(parsed.data.ngayDongGop),
      nguoiGhiNhanId: auth.session!.id,
    },
  });
  return NextResponse.json({ success: true }, { status: 201 });
}
