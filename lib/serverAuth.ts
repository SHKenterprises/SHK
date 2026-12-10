import crypto from "crypto";
import { NextResponse } from "next/server";

export const JWT_COOKIE_NAME = "shk_session";
export const JWT_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface JwtUserPayload {
  sub: string;
  email: string;
  role: "customer" | "admin";
  iat: number;
  exp: number;
}

function getJwtSecret(): string {
  const secret =
    process.env.AUTH_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_Secret_key ||
    process.env.SUPABASE_SECRET_KEY;

  if (secret && secret.length >= 16) {
    return secret;
  }
  return crypto
    .createHash("sha256")
    .update("shk-enterprises-dev-jwt-fallback")
    .digest("hex");
}

/* ==========================================================
   1. PASSWORD HASHING (Per-user random salt + scrypt)
   ========================================================== */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;

  const expectedBuf = Buffer.from(keyHex, "hex");
  const actualBuf = crypto.scryptSync(password, salt, 64);
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

/* ==========================================================
   2. STATELESS HS256 JWT + HTTPONLY COOKIE HELPERS
   ========================================================== */
export function signJwt(user: {
  id: string;
  email: string;
  role: "customer" | "admin";
}): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const header = Buffer.from(
    JSON.stringify({ alg: "HS256", typ: "JWT" }),
    "utf8"
  ).toString("base64url");

  const payload: JwtUserPayload = {
    sub: user.id,
    email: user.email,
    role: user.role,
    iat: nowSec,
    exp: nowSec + JWT_TTL_SECONDS,
  };

  const encodedPayload = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const signingInput = `${header}.${encodedPayload}`;
  const signature = crypto
    .createHmac("sha256", getJwtSecret())
    .update(signingInput)
    .digest("base64url");

  return `${signingInput}.${signature}`;
}

export function verifyJwt(token: string | undefined | null): JwtUserPayload | null {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const [headerPart, payloadPart, sigPart] = parts;
  if (!headerPart || !payloadPart || !sigPart) return null;

  const signingInput = `${headerPart}.${payloadPart}`;
  const expectedSig = crypto
    .createHmac("sha256", getJwtSecret())
    .update(signingInput)
    .digest("base64url");

  const sigBuf = Buffer.from(sigPart, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const header = JSON.parse(
      Buffer.from(headerPart, "base64url").toString("utf8")
    );
    if (header?.alg !== "HS256") return null;

    const payload = JSON.parse(
      Buffer.from(payloadPart, "base64url").toString("utf8")
    ) as JwtUserPayload;

    if (!payload?.sub || !payload?.email || !payload?.exp) return null;
    if (payload.exp <= Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

export function setJwtCookie(res: NextResponse, jwtToken: string): void {
  res.cookies.set(JWT_COOKIE_NAME, jwtToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: JWT_TTL_SECONDS,
  });
}

export function clearJwtCookie(res: NextResponse): void {
  res.cookies.set(JWT_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

/* ==========================================================
   3. SLIDING-WINDOW RATE LIMITER FOR AUTH ROUTES
   ========================================================== */
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(
  bucketKey: string,
  maxRequests: number = 15,
  windowMs: number = 15 * 60 * 1000
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const entry = rateLimitMap.get(bucketKey);

  if (!entry || entry.resetAt <= now) {
    rateLimitMap.set(bucketKey, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSec: 0 };
  }

  if (entry.count >= maxRequests) {
    return {
      allowed: false,
      retryAfterSec: Math.ceil((entry.resetAt - now) / 1000),
    };
  }

  entry.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}
