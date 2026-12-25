import { NextResponse } from "next/server";
import { laySession, type SessionUser } from "@/lib/auth";
import type { ZodError } from "zod";

export async function requireSession() {
  const session = await laySession();
  if (!session) return { session: null, response: NextResponse.json({ error: "Chưa đăng nhập", code: "UNAUTHORIZED" }, { status: 401 }) };
  return { session: session as SessionUser, response: null };
}

export function requireAdmin(session: SessionUser) {
  if (session.vaiTro !== "BAN_QUAN_TRI") {
    return NextResponse.json({ error: "Chức năng chỉ dành cho Ban quản trị", code: "FORBIDDEN" }, { status: 403 });
  }
  return null;
}

export function zodError(error: ZodError) {
  return NextResponse.json({ error: error.issues[0]?.message ?? "Dữ liệu không hợp lệ", code: "VALIDATION_ERROR" }, { status: 400 });
}
