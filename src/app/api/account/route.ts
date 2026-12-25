import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireSession, zodError } from "@/lib/api";
import { bamMatKhau, verifyMatKhau } from "@/lib/auth";

export async function GET() {
  const auth = await requireSession();
  if (auth.response) return auth.response;
  const account = await prisma.taiKhoan.findUnique({ where: { id: auth.session!.id } });
  return NextResponse.json({ account: account ? { id: account.id, tenDangNhap: account.tenDangNhap, hoTen: account.hoTen, email: account.email, vaiTro: account.vaiTro } : null });
}

export async function PATCH(request: Request) {
  const auth = await requireSession();
  if (auth.response) return auth.response;
  const parsed = z.object({ hoTen: z.string().min(3), email: z.string().email().optional().or(z.literal("")) }).safeParse(await request.json());
  if (!parsed.success) return zodError(parsed.error);
  await prisma.taiKhoan.update({ where: { id: auth.session!.id }, data: { hoTen: parsed.data.hoTen, email: parsed.data.email || null } });
  return NextResponse.json({ success: true });
}

export async function POST(request: Request) {
  const auth = await requireSession();
  if (auth.response) return auth.response;
  const parsed = z.object({ matKhauCu: z.string().min(1), matKhauMoi: z.string().min(8) }).safeParse(await request.json());
  if (!parsed.success) return zodError(parsed.error);
  const account = await prisma.taiKhoan.findUnique({ where: { id: auth.session!.id } });
  if (!account || !(await verifyMatKhau(parsed.data.matKhauCu, account.matKhauBam))) {
    return NextResponse.json({ error: "Mật khẩu cũ không đúng", code: "MAT_KHAU_CU_SAI" }, { status: 400 });
  }
  await prisma.taiKhoan.update({ where: { id: account.id }, data: { matKhauBam: await bamMatKhau(parsed.data.matKhauMoi) } });
  return NextResponse.json({ success: true });
}
