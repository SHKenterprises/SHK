import fs from "fs";
import path from "path";
import crypto from "crypto";

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  password_hash: string;
  role: "customer" | "admin";
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type PublicUser = Omit<UserRecord, "password_hash">;

interface LocalUserDatabase {
  users: UserRecord[];
}

const LOCAL_STORE_PATH = path.join(process.cwd(), "data", "authStore.json");

function getSupabaseAdminConfig(): { url: string; serviceKey: string } | null {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/+$/, "");
  const serviceKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_Secret_key ||
    process.env.SUPABASE_SECRET_KEY ||
    "";

  if (!url.startsWith("https://") || serviceKey.length < 20) {
    return null;
  }
  return { url, serviceKey };
}

async function supabaseUserFetch<T = any>(
  tablePath: string,
  init: RequestInit = {}
): Promise<{ ok: boolean; data: T | null }> {
  const cfg = getSupabaseAdminConfig();
  if (!cfg) return { ok: false, data: null };

  try {
    const res = await fetch(`${cfg.url}/rest/v1/${tablePath}`, {
      ...init,
      headers: {
        apikey: cfg.serviceKey,
        Authorization: `Bearer ${cfg.serviceKey}`,
        "Content-Type": "application/json",
        ...(init.headers || {}),
      },
      cache: "no-store",
    });

    if (!res.ok) {
      return { ok: false, data: null };
    }

    if (res.status === 204) {
      return { ok: true, data: null };
    }

    const data = (await res.json()) as T;
    return { ok: true, data };
  } catch {
    return { ok: false, data: null };
  }
}

function readLocalStore(): LocalUserDatabase {
  try {
    if (fs.existsSync(LOCAL_STORE_PATH)) {
      const raw = fs.readFileSync(LOCAL_STORE_PATH, "utf8");
      const parsed = JSON.parse(raw);
      return {
        users: Array.isArray(parsed.users) ? parsed.users : [],
      };
    }
  } catch {}
  return { users: [] };
}

function writeLocalStore(db: LocalUserDatabase): void {
  const dir = path.dirname(LOCAL_STORE_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(LOCAL_STORE_PATH, JSON.stringify(db, null, 2), "utf8");
}

export function sanitizeUser(user: UserRecord): PublicUser {
  const { password_hash: _, ...safe } = user;
  return safe;
}

/* ==========================================================
   USER TABLE DATA ACCESS (public."user")
   ========================================================== */
export async function findUserByEmail(email: string): Promise<UserRecord | null> {
  const normalized = email.trim().toLowerCase();
  const sb = await supabaseUserFetch<UserRecord[]>(
    `user?email=eq.${encodeURIComponent(normalized)}&limit=1`
  );
  if (sb.ok && Array.isArray(sb.data)) {
    return sb.data[0] || null;
  }

  const db = readLocalStore();
  return db.users.find((u) => u.email.toLowerCase() === normalized) || null;
}

export async function findUserById(id: string): Promise<UserRecord | null> {
  const sb = await supabaseUserFetch<UserRecord[]>(
    `user?id=eq.${encodeURIComponent(id)}&limit=1`
  );
  if (sb.ok && Array.isArray(sb.data)) {
    return sb.data[0] || null;
  }

  const db = readLocalStore();
  return db.users.find((u) => u.id === id) || null;
}

export async function createUserRecord(input: {
  name: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  passwordHash: string;
  role?: "customer" | "admin";
}): Promise<UserRecord> {
  const now = new Date().toISOString();
  const record: UserRecord = {
    id: crypto.randomUUID(),
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    phone: (input.phone || "").trim(),
    address: (input.address || "").trim(),
    city: (input.city || "").trim(),
    state: (input.state || "").trim(),
    pincode: (input.pincode || "").trim(),
    password_hash: input.passwordHash,
    role: input.role || "customer",
    is_active: true,
    created_at: now,
    updated_at: now,
  };

  const sb = await supabaseUserFetch<UserRecord[]>("user", {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify(record),
  });
  if (sb.ok && Array.isArray(sb.data) && sb.data[0]) {
    return sb.data[0];
  }

  const db = readLocalStore();
  db.users.push(record);
  writeLocalStore(db);
  return record;
}

export async function updateUserRecord(
  userId: string,
  updates: {
    name?: string;
    phone?: string;
    address?: string;
    city?: string;
    state?: string;
    pincode?: string;
  }
): Promise<UserRecord | null> {
  const now = new Date().toISOString();
  const patch: Record<string, string> = { updated_at: now };
  if (updates.name !== undefined) patch.name = updates.name.trim();
  if (updates.phone !== undefined) patch.phone = updates.phone.trim();
  if (updates.address !== undefined) patch.address = updates.address.trim();
  if (updates.city !== undefined) patch.city = updates.city.trim();
  if (updates.state !== undefined) patch.state = updates.state.trim();
  if (updates.pincode !== undefined) patch.pincode = updates.pincode.trim();

  const sb = await supabaseUserFetch<UserRecord[]>(
    `user?id=eq.${encodeURIComponent(userId)}`,
    {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify(patch),
    }
  );
  if (sb.ok && Array.isArray(sb.data) && sb.data[0]) {
    return sb.data[0];
  }

  const db = readLocalStore();
  let updated: UserRecord | null = null;
  db.users = db.users.map((u) => {
    if (u.id === userId) {
      updated = { ...u, ...patch };
      return updated;
    }
    return u;
  });
  if (updated) {
    writeLocalStore(db);
  }
  return updated;
}

export async function listAllUsers(): Promise<{
  users: PublicUser[];
  source: "supabase" | "local";
}> {
  const sb = await supabaseUserFetch<UserRecord[]>(
    "user?select=id,name,email,phone,address,city,state,pincode,role,is_active,created_at,updated_at&order=created_at.desc"
  );
  if (sb.ok && Array.isArray(sb.data)) {
    return {
      users: sb.data.map(sanitizeUser),
      source: "supabase",
    };
  }

  const db = readLocalStore();
  const sorted = [...db.users]
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )
    .map(sanitizeUser);
  return { users: sorted, source: "local" };
}
