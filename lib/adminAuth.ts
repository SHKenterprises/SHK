import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  JWT_TTL_SECONDS,
  signJwt,
  verifyJwt,
  verifyPassword,
} from "./serverAuth";
import { findUserByEmail, findUserById } from "./authStore";

export const ADMIN_COOKIE_NAME = "shk_admin_session";

export interface AdminPrincipal {
  id: string;
  name: string;
  email: string;
  role: "admin";
}

function getEnvAdminCredentials(): {
  email: string;
  password: string;
  name: string;
} | null {
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "";
  if (!email || !password) return null;

  return {
    email,
    password,
    name: process.env.ADMIN_NAME || "SHK Admin",
  };
}

function timingSafeStringEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash("sha256").update(a).digest();
  const hashB = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export async function verifyAdminCredentials(
  emailInput: string,
  passwordInput: string
): Promise<AdminPrincipal | null> {
  const email = emailInput.trim().toLowerCase();
  if (!email || !passwordInput) return null;

  // 1. Check DB user with admin role
  const dbUser = await findUserByEmail(email);
  if (
    dbUser &&
    dbUser.is_active &&
    dbUser.role === "admin" &&
    verifyPassword(passwordInput, dbUser.password_hash)
  ) {
    return {
      id: dbUser.id,
      name: dbUser.name,
      email: dbUser.email,
      role: "admin",
    };
  }

  // 2. Check explicitly configured environment admin credentials (if set)
  const envAdmin = getEnvAdminCredentials();
  if (
    envAdmin &&
    timingSafeStringEqual(email, envAdmin.email) &&
    timingSafeStringEqual(passwordInput, envAdmin.password)
  ) {
    return {
      id: "admin-root",
      name: envAdmin.name,
      email: envAdmin.email,
      role: "admin",
    };
  }

  return null;
}

export function signAdminJwt(admin: AdminPrincipal): string {
  return signJwt({
    id: admin.id,
    email: admin.email,
    role: "admin",
  });
}

export function setAdminCookie(res: NextResponse, jwtToken: string): void {
  res.cookies.set(ADMIN_COOKIE_NAME, jwtToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: JWT_TTL_SECONDS,
  });
}

export function clearAdminCookie(res: NextResponse): void {
  res.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function getAuthenticatedAdmin(): Promise<AdminPrincipal | null> {
  try {
    const cookieStore = await cookies();
    const rawJwt = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
    const payload = verifyJwt(rawJwt);
    if (!payload || payload.role !== "admin") return null;

    if (payload.sub === "admin-root") {
      const envAdmin = getEnvAdminCredentials();
      if (!envAdmin || payload.email !== envAdmin.email) return null;
      return {
        id: "admin-root",
        name: envAdmin.name,
        email: envAdmin.email,
        role: "admin",
      };
    }

    const dbUser = await findUserById(payload.sub);
    if (!dbUser || !dbUser.is_active || dbUser.role !== "admin") {
      return null;
    }

    return {
      id: dbUser.id,
      name: dbUser.name,
      email: dbUser.email,
      role: "admin",
    };
  } catch {
    return null;
  }
}
