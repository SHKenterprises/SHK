import { NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/serverAuth";
import {
  setAdminCookie,
  signAdminJwt,
  verifyAdminCredentials,
} from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const body = await req.json();
    const email = String(body?.email || "").trim().toLowerCase();
    const password = String(body?.password || "");

    const rl = checkRateLimit(`admin-login:${ip}:${email}`, 12, 15 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Too many login attempts. Retry in ${rl.retryAfterSec}s.` },
        { status: 429 }
      );
    }

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const admin = await verifyAdminCredentials(email, password);
    if (!admin) {
      return NextResponse.json(
        { error: "Invalid administrator email or password." },
        { status: 401 }
      );
    }

    const token = signAdminJwt(admin);
    const res = NextResponse.json({ success: true, admin }, { status: 200 });
    setAdminCookie(res, token);
    return res;
  } catch {
    return NextResponse.json(
      { error: "Admin authentication failed. Please try again." },
      { status: 500 }
    );
  }
}
