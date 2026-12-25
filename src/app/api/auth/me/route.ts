import { NextResponse } from "next/server";
import { requireSession } from "@/lib/api";

export async function GET() {
  const { session, response } = await requireSession();
  if (response) return response;
  return NextResponse.json({ user: session });
}
