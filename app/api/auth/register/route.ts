import { NextResponse } from "next/server";
import {
  checkRateLimit,
  hashPassword,
  setJwtCookie,
  signJwt,
} from "@/lib/serverAuth";
import {
  createUserRecord,
  findUserByEmail,
  sanitizeUser,
} from "@/lib/authStore";

export const dynamic = "force-dynamic";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const rl = checkRateLimit(`register:${ip}`, 12, 15 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Too many registration attempts. Try again in ${rl.retryAfterSec}s.` },
        { status: 429 }
      );
    }

    const body = await req.json();
    const name = String(body?.name || "").trim();
    const email = String(body?.email || "").trim().toLowerCase();
    const phone = String(body?.phone || "").trim();
    const address = String(body?.address || "").trim();
    const city = String(body?.city || "").trim();
    const state = String(body?.state || "").trim();
    const pincode = String(body?.pincode || "").trim();
    const password = String(body?.password || "");

    if (name.length < 2) {
      return NextResponse.json(
        { error: "Please enter your full name (minimum 2 characters)." },
        { status: 400 }
      );
    }
    if (!EMAIL_RE.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }
    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters long." },
        { status: 400 }
      );
    }

    const existing = await findUserByEmail(email);
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists. Please sign in." },
        { status: 409 }
      );
    }

    const passwordHash = hashPassword(password);
    const createdUser = await createUserRecord({
      name,
      email,
      phone,
      address,
      city,
      state,
      pincode,
      passwordHash,
      role: "customer",
    });

    const jwtToken = signJwt({
      id: createdUser.id,
      email: createdUser.email,
      role: createdUser.role,
    });

    const res = NextResponse.json(
      { success: true, user: sanitizeUser(createdUser) },
      { status: 201 }
    );
    setJwtCookie(res, jwtToken);
    return res;
  } catch (err: any) {
    console.error("Register error:", err);
    return NextResponse.json(
      { error: "Registration failed. Please try again." },
      { status: 500 }
    );
  }
}
