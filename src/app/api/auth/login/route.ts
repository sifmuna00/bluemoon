import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { verifyMatKhau, taoSession, SESSION_COOKIE } from "@/lib/auth";
import { zodError } from "@/lib/api";

const schema = z.object({
  tenDangNhap: z.string().min(1, "Vui lòng nhập tên đăng nhập"),
  matKhau: z.string().min(1, "Vui lòng nhập mật khẩu"),
});

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return zodError(parsed.error);
  const account = await prisma.taiKhoan.findUnique({ where: { tenDangNhap: parsed.data.tenDangNhap } });
  if (!account || !(await verifyMatKhau(parsed.data.matKhau, account.matKhauBam))) {
    return NextResponse.json({ error: "Tên đăng nhập hoặc mật khẩu không đúng", code: "SAI_THONG_TIN" }, { status: 401 });
  }
  const token = await taoSession(account);
  const response = NextResponse.json({
    user: { id: account.id, tenDangNhap: account.tenDangNhap, hoTen: account.hoTen, vaiTro: account.vaiTro },
  });
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
  return response;
}
