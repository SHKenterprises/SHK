import fs from "fs";
import path from "path";
import crypto from "crypto";

export interface SiteVisitRecord {
  id: string;
  visitor_id: string;
  visitor_type: "Guest" | "Registered";
  user_id: string | null;
  user_name: string;
  user_email: string;
  path: string;
  device: string;
  referrer: string;
  created_at: string;
}

const LOCAL_VISIT_STORE_PATH = path.join(process.cwd(), "data", "visitsStore.json");
const MAX_LOCAL_VISITS = 300;

function getSupabaseConfig(): { url: string; key: string } | null {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/+$/, "");
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_Secret_key ||
    process.env.SUPABASE_SECRET_KEY ||
    "";

  if (!url.startsWith("https://") || key.length < 20) {
    return null;
  }
  return { url, key };
}

async function supabaseVisitFetch<T = any>(
  tablePath: string,
  init: RequestInit = {}
): Promise<{ ok: boolean; data: T | null }> {
  const cfg = getSupabaseConfig();
  if (!cfg) return { ok: false, data: null };

  try {
    const res = await fetch(`${cfg.url}/rest/v1/${tablePath}`, {
      ...init,
      headers: {
        apikey: cfg.key,
        Authorization: `Bearer ${cfg.key}`,
        "Content-Type": "application/json",
        ...(init.headers || {}),
      },
      cache: "no-store",
    });

    if (!res.ok) return { ok: false, data: null };
    if (res.status === 204) return { ok: true, data: null };
    return { ok: true, data: (await res.json()) as T };
  } catch {
    return { ok: false, data: null };
  }
}

function normalizeVisit(row: any): SiteVisitRecord {
  return {
    id: String(row?.id || crypto.randomUUID()),
    visitor_id: String(row?.visitor_id || "anon"),
    visitor_type: row?.visitor_type === "Registered" ? "Registered" : "Guest",
    user_id: row?.user_id ? String(row.user_id) : null,
    user_name: String(row?.user_name || ""),
    user_email: String(row?.user_email || ""),
    path: String(row?.path || "/"),
    device: String(row?.device || "Desktop"),
    referrer: String(row?.referrer || ""),
    created_at: String(row?.created_at || new Date().toISOString()),
  };
}

function readLocalVisits(): SiteVisitRecord[] {
  try {
    if (fs.existsSync(LOCAL_VISIT_STORE_PATH)) {
      const raw = fs.readFileSync(LOCAL_VISIT_STORE_PATH, "utf8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed?.visits)) {
        return parsed.visits.map(normalizeVisit);
      }
    }
  } catch {}
  return [];
}

function writeLocalVisits(visits: SiteVisitRecord[]): void {
  const dir = path.dirname(LOCAL_VISIT_STORE_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(
    LOCAL_VISIT_STORE_PATH,
    JSON.stringify({ visits: visits.slice(0, MAX_LOCAL_VISITS) }, null, 2),
    "utf8"
  );
}

export async function recordSiteVisit(input: {
  visitorId: string;
  userId?: string | null;
  userName?: string;
  userEmail?: string;
  path: string;
  device?: string;
  referrer?: string;
}): Promise<{ visit: SiteVisitRecord; source: "supabase" | "local" }> {
  const now = new Date().toISOString();
  const payload = {
    visitor_id: input.visitorId.trim() || "anon",
    visitor_type: input.userId ? "Registered" : "Guest",
    user_id: input.userId || null,
    user_name: (input.userName || "").trim(),
    user_email: (input.userEmail || "").trim().toLowerCase(),
    path: input.path.trim() || "/",
    device: (input.device || "Desktop").trim(),
    referrer: (input.referrer || "").trim().slice(0, 200),
    created_at: now,
  };

  const sb = await supabaseVisitFetch<any[]>("site_visits", {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify(payload),
  });

  if (sb.ok && Array.isArray(sb.data) && sb.data[0]) {
    return { visit: normalizeVisit(sb.data[0]), source: "supabase" };
  }

  const localVisit = normalizeVisit({ id: crypto.randomUUID(), ...payload });
  const existing = readLocalVisits();
  writeLocalVisits([localVisit, ...existing]);
  return { visit: localVisit, source: "local" };
}

export async function listSiteVisits(limit = 120): Promise<{
  visits: SiteVisitRecord[];
  source: "supabase" | "local";
}> {
  const sb = await supabaseVisitFetch<any[]>(
    `site_visits?select=*&order=created_at.desc&limit=${Math.min(Math.max(limit, 1), 500)}`
  );
  if (sb.ok && Array.isArray(sb.data)) {
    return {
      visits: sb.data.map(normalizeVisit),
      source: "supabase",
    };
  }

  return {
    visits: readLocalVisits().slice(0, limit),
    source: "local",
  };
}
