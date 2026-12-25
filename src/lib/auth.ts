import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { compare, hash } from "bcryptjs";
import { prisma } from "@/lib/prisma";

export const SESSION_COOKIE = "bluemoon_session";

function secret() {
  return new TextEncoder().encode(process.env.SESSION_SECRET ?? "change-me-in-production");
}

export async function bamMatKhau(password: string) {
  return hash(password, 12);
}

export async function verifyMatKhau(password: string, hashed: string) {
  return compare(password, hashed);
}

export async function taoSession(account: { id: string; tenDangNhap: string; hoTen: string; vaiTro: string }) {
  return new SignJWT({
    id: account.id,
    tenDangNhap: account.tenDangNhap,
    hoTen: account.hoTen,
    vaiTro: account.vaiTro,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(secret());
}

export type SessionUser = {
  id: string;
  tenDangNhap: string;
  hoTen: string;
  vaiTro: "BAN_QUAN_TRI" | "NGUOI_THU_PHI";
};

export async function laySession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return payload as unknown as SessionUser;
  } catch {
    return null;
  }
}

export async function yeuCauDangNhap() {
  const session = await laySession();
  if (!session) return null;
  const account = await prisma.taiKhoan.findUnique({ where: { id: session.id } });
  if (!account) return null;
  return session;
}
