import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireSession, requireAdmin, zodError } from "@/lib/api";

const schema = z.object({ lyDoHuy: z.string().trim().min(3, "Vui lòng nhập lý do hủy") });

export async function POST(request: Request, context: RouteContext<"/api/payments/[id]/cancel">) {
  const auth = await requireSession();
  if (auth.response) return auth.response;
  const forbidden = requireAdmin(auth.session!);
  if (forbidden) return forbidden;
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return zodError(parsed.error);
  const { id } = await context.params;

  const payment = await prisma.lanNopPhi.findUnique({ where: { id } });
  if (!payment) return NextResponse.json({ error: "Không tìm thấy lần nộp", code: "NOT_FOUND" }, { status: 404 });
  if (payment.tinhTrang === "DA_HUY") return NextResponse.json({ error: "Lần nộp đã được hủy", code: "DA_HUY" }, { status: 409 });

  await prisma.lanNopPhi.update({
    where: { id },
    data: {
      tinhTrang: "DA_HUY",
      lyDoHuy: parsed.data.lyDoHuy,
      nguoiHuyId: auth.session!.id,
      thoiDiemHuy: new Date(),
    },
  });
  return NextResponse.json({ success: true });
}
