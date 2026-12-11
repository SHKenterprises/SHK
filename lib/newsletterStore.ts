import fs from "fs";
import path from "path";
import crypto from "crypto";

export interface NewsletterSubscriber {
  id: string;
  email: string;
  status: string;
  created_at: string;
}

const LOCAL_NEWSLETTER_PATH = path.join(
  process.cwd(),
  "data",
  "newsletterStore.json"
);

function getSupabaseConfig(): { url: string; key: string } | null {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/+$/, "");
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_Secret_key ||
    process.env.SUPABASE_SECRET_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_Publishable_key ||
    "";

  if (!url.startsWith("https://") || key.length < 20) {
    return null;
  }
  return { url, key };
}

async function supabaseNewsletterFetch<T = any>(
  tablePath: string,
  init: RequestInit = {}
): Promise<{ ok: boolean; status: number; data: T | null }> {
  const cfg = getSupabaseConfig();
  if (!cfg) return { ok: false, status: 0, data: null };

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

    if (!res.ok) return { ok: false, status: res.status, data: null };
    if (res.status === 204) return { ok: true, status: 204, data: null };
    return { ok: true, status: res.status, data: (await res.json()) as T };
  } catch {
    return { ok: false, status: 0, data: null };
  }
}

function normalizeSubscriber(row: any): NewsletterSubscriber {
  return {
    id: String(row?.id || crypto.randomUUID()),
    email: String(row?.email || "").toLowerCase(),
    status: String(row?.status || "Subscribed"),
    created_at: String(row?.created_at || new Date().toISOString()),
  };
}

function readLocalSubscribers(): NewsletterSubscriber[] {
  try {
    if (fs.existsSync(LOCAL_NEWSLETTER_PATH)) {
      const raw = fs.readFileSync(LOCAL_NEWSLETTER_PATH, "utf8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed?.subscribers)) {
        return parsed.subscribers
          .map(normalizeSubscriber)
          .sort(
            (a: NewsletterSubscriber, b: NewsletterSubscriber) =>
              new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          );
      }
    }
  } catch {}
  return [];
}

function writeLocalSubscribers(subscribers: NewsletterSubscriber[]): void {
  const dir = path.dirname(LOCAL_NEWSLETTER_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(
    LOCAL_NEWSLETTER_PATH,
    JSON.stringify({ subscribers }, null, 2),
    "utf8"
  );
}

export async function listSubscribers(): Promise<{
  subscribers: NewsletterSubscriber[];
  source: "supabase" | "local";
}> {
  const sb = await supabaseNewsletterFetch<any[]>(
    "subscribers?select=*&order=created_at.desc"
  );
  if (sb.ok && Array.isArray(sb.data)) {
    return {
      subscribers: sb.data.map(normalizeSubscriber),
      source: "supabase",
    };
  }

  return {
    subscribers: readLocalSubscribers(),
    source: "local",
  };
}

export async function subscribeEmailRecord(emailInput: string): Promise<{
  subscriber: NewsletterSubscriber;
  alreadySubscribed: boolean;
  source: "supabase" | "local";
}> {
  const email = emailInput.trim().toLowerCase();
  const existingCheck = await supabaseNewsletterFetch<any[]>(
    `subscribers?email=eq.${encodeURIComponent(email)}&limit=1`
  );

  if (existingCheck.ok && Array.isArray(existingCheck.data)) {
    if (existingCheck.data[0]) {
      return {
        subscriber: normalizeSubscriber(existingCheck.data[0]),
        alreadySubscribed: true,
        source: "supabase",
      };
    }

    const insertRes = await supabaseNewsletterFetch<any[]>("subscribers", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({
        email,
        status: "Subscribed",
        created_at: new Date().toISOString(),
      }),
    });

    if (insertRes.ok && Array.isArray(insertRes.data) && insertRes.data[0]) {
      return {
        subscriber: normalizeSubscriber(insertRes.data[0]),
        alreadySubscribed: false,
        source: "supabase",
      };
    }
  }

  const local = readLocalSubscribers();
  const existingLocal = local.find((s) => s.email.toLowerCase() === email);
  if (existingLocal) {
    return {
      subscriber: existingLocal,
      alreadySubscribed: true,
      source: "local",
    };
  }

  const record = normalizeSubscriber({
    id: crypto.randomUUID(),
    email,
    status: "Subscribed",
    created_at: new Date().toISOString(),
  });
  writeLocalSubscribers([record, ...local]);
  return {
    subscriber: record,
    alreadySubscribed: false,
    source: "local",
  };
}

export async function deleteSubscriberRecord(idOrEmail: string): Promise<{
  deleted: boolean;
  source: "supabase" | "local";
}> {
  const key = idOrEmail.trim();
  const col = key.includes("@") ? "email" : "id";
  const sb = await supabaseNewsletterFetch<any[]>(
    `subscribers?${col}=eq.${encodeURIComponent(key)}`,
    {
      method: "DELETE",
      headers: { Prefer: "return=representation" },
    }
  );

  if (sb.ok && Array.isArray(sb.data) && sb.data.length > 0) {
    return { deleted: true, source: "supabase" };
  }

  const local = readLocalSubscribers();
  const next = local.filter(
    (s) => s.id !== key && s.email.toLowerCase() !== key.toLowerCase()
  );
  if (next.length !== local.length) {
    writeLocalSubscribers(next);
    return { deleted: true, source: "local" };
  }

  return { deleted: false, source: sb.ok ? "supabase" : "local" };
}
