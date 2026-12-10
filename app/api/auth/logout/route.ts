import { NextResponse } from "next/server";
import { clearJwtCookie } from "@/lib/serverAuth";

export const dynamic = "force-dynamic";

export async function POST() {
  const res = NextResponse.json({ success: true });
  clearJwtCookie(res);
  return res;
}
