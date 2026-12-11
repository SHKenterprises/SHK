import fs from "fs";
import path from "path";

export interface ClientTestimonial {
  id: string;
  name: string;
  role: string;
  location: string;
  badge: string;
  quote: string;
  stars: number;
  initials: string;
  avatarBg: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

const LOCAL_TESTIMONIAL_PATH = path.join(
  process.cwd(),
  "data",
  "testimonialsStore.json"
);

const AVATAR_GRADIENTS = [
  "linear-gradient(135deg, #27272a, #111111)",
  "linear-gradient(135deg, #b8915c, #8a693d)",
  "linear-gradient(135deg, #3f3f46, #18181b)",
  "linear-gradient(135deg, #1f2937, #111111)",
  "linear-gradient(135deg, #786348, #4d3f2c)",
  "linear-gradient(135deg, #292524, #111111)",
];

export const DEFAULT_TESTIMONIALS: ClientTestimonial[] = [
  {
    id: "client-1",
    stars: 5,
    badge: "Hackett White Oxford Shirt",
    quote:
      "Amazing quality and super stylish! The combed cotton weave feels crisp and holds its structure after multiple washes. SHK never disappoints.",
    initials: "RM",
    avatarBg: "linear-gradient(135deg, #27272a, #111111)",
    name: "Rohan Mehta",
    role: "Verified Buyer",
    location: "Mumbai, Maharashtra",
    display_order: 1,
    is_active: true,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "client-2",
    stars: 5,
    badge: "Polo Sea Green Linen Shirt",
    quote:
      "Best men's shirt collection in my wardrobe right now. Breathable textured linen, luxury champagne packaging, and a razor-sharp fit.",
    initials: "SP",
    avatarBg: "linear-gradient(135deg, #b8915c, #8a693d)",
    name: "Sneha Patil",
    role: "Verified Buyer",
    location: "Pune, Maharashtra",
    display_order: 2,
    is_active: true,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "client-3",
    stars: 5,
    badge: "Calvin Klein Corduroy Shirt",
    quote:
      "Trendy colors and great service. The fine-wale corduroy shirt is insanely soft and looks effortless both casually and dressed up.",
    initials: "AS",
    avatarBg: "linear-gradient(135deg, #3f3f46, #18181b)",
    name: "Aman Sharma",
    role: "Verified Buyer",
    location: "New Delhi",
    display_order: 3,
    is_active: true,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "client-4",
    stars: 5,
    badge: "Hackett Heritage Oxford",
    quote:
      "Ordered three colorways from the Heritage Oxford collection. Button-down collar roll and stitching feel genuinely bespoke.",
    initials: "KM",
    avatarBg: "linear-gradient(135deg, #1f2937, #111111)",
    name: "Kabir Malhotra",
    role: "Verified Buyer",
    location: "Bengaluru, Karnataka",
    display_order: 4,
    is_active: true,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "client-5",
    stars: 5,
    badge: "Polo Slim Fit Linen",
    quote:
      "Fabric weight and drape are unreal for the price. Easy 7-day size exchange gave me complete confidence ordering online.",
    initials: "AK",
    avatarBg: "linear-gradient(135deg, #786348, #4d3f2c)",
    name: "Ananya Kapoor",
    role: "Verified Buyer",
    location: "Chandigarh",
    display_order: 5,
    is_active: true,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "client-6",
    stars: 5,
    badge: "Polo Classic Washed Shirt",
    quote:
      "Garment-washed cotton feels super soft and comfortable all day. Fast delivery and neat packaging.",
    initials: "VR",
    avatarBg: "linear-gradient(135deg, #292524, #111111)",
    name: "Vikram Rathore",
    role: "Verified Buyer",
    location: "Jaipur, Rajasthan",
    display_order: 6,
    is_active: true,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
  },
];

function computeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return (parts[0]?.slice(0, 2) || "SH").toUpperCase();
}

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

async function supabaseTestimonialFetch<T = any>(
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

function normalizeRow(row: any, idx: number): ClientTestimonial {
  const name = String(row?.name || "Client");
  return {
    id: String(row?.id || `client-${idx + 1}`),
    name,
    role: String(row?.role || "Verified Buyer"),
    location: String(row?.location || ""),
    badge: String(row?.badge || "SHK Collection"),
    quote: String(row?.quote || ""),
    stars: Math.min(5, Math.max(1, Number(row?.stars || 5))),
    initials: String(row?.initials || computeInitials(name)),
    avatarBg: String(
      row?.avatar_bg ||
        row?.avatarBg ||
        AVATAR_GRADIENTS[idx % AVATAR_GRADIENTS.length]
    ),
    display_order: Number(row?.display_order ?? idx + 1),
    is_active: row?.is_active === undefined ? true : Boolean(row.is_active),
    created_at: String(row?.created_at || new Date().toISOString()),
    updated_at: String(row?.updated_at || new Date().toISOString()),
  };
}

function readLocalTestimonials(): ClientTestimonial[] {
  try {
    if (fs.existsSync(LOCAL_TESTIMONIAL_PATH)) {
      const raw = fs.readFileSync(LOCAL_TESTIMONIAL_PATH, "utf8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed?.testimonials)) {
        return parsed.testimonials
          .map(normalizeRow)
          .sort((a: ClientTestimonial, b: ClientTestimonial) => a.display_order - b.display_order);
      }
    }
  } catch {}
  writeLocalTestimonials(DEFAULT_TESTIMONIALS);
  return [...DEFAULT_TESTIMONIALS];
}

function writeLocalTestimonials(testimonials: ClientTestimonial[]): void {
  const dir = path.dirname(LOCAL_TESTIMONIAL_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(
    LOCAL_TESTIMONIAL_PATH,
    JSON.stringify({ testimonials }, null, 2),
    "utf8"
  );
}

export async function listTestimonials(options?: {
  activeOnly?: boolean;
}): Promise<{ testimonials: ClientTestimonial[]; source: "supabase" | "local" }> {
  const sb = await supabaseTestimonialFetch<any[]>(
    "client_testimonials?select=*&order=display_order.asc,created_at.asc"
  );

  if (sb.ok && Array.isArray(sb.data)) {
    const normalized = sb.data
      .map(normalizeRow)
      .sort((a, b) => a.display_order - b.display_order);
    const list = options?.activeOnly
      ? normalized.filter((t) => t.is_active)
      : normalized;
    return { testimonials: list, source: "supabase" };
  }

  const local = readLocalTestimonials();
  const list = options?.activeOnly ? local.filter((t) => t.is_active) : local;
  return { testimonials: list, source: "local" };
}

export async function createTestimonialRecord(input: {
  name: string;
  role?: string;
  location?: string;
  badge?: string;
  quote: string;
  stars?: number;
  display_order?: number;
  is_active?: boolean;
}): Promise<{ testimonial: ClientTestimonial; source: "supabase" | "local" }> {
  const now = new Date().toISOString();
  const existing = await listTestimonials();
  const id = `client-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const order =
    input.display_order !== undefined && !Number.isNaN(Number(input.display_order))
      ? Number(input.display_order)
      : existing.testimonials.length + 1;

  const payload = {
    id,
    name: input.name.trim(),
    role: (input.role || "Verified Buyer").trim(),
    location: (input.location || "").trim(),
    badge: (input.badge || "SHK Collection").trim(),
    quote: input.quote.trim(),
    stars: Math.min(5, Math.max(1, Number(input.stars || 5))),
    initials: computeInitials(input.name),
    avatar_bg: AVATAR_GRADIENTS[existing.testimonials.length % AVATAR_GRADIENTS.length],
    display_order: order,
    is_active: input.is_active === undefined ? true : Boolean(input.is_active),
    created_at: now,
    updated_at: now,
  };

  const sb = await supabaseTestimonialFetch<any[]>("client_testimonials", {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify(payload),
  });

  if (sb.ok && Array.isArray(sb.data) && sb.data[0]) {
    return { testimonial: normalizeRow(sb.data[0], 0), source: "supabase" };
  }

  const local = readLocalTestimonials();
  const item = normalizeRow(payload, local.length);
  writeLocalTestimonials([...local, item].sort((a, b) => a.display_order - b.display_order));
  return { testimonial: item, source: "local" };
}

export async function updateTestimonialRecord(
  id: string,
  updates: {
    name?: string;
    role?: string;
    location?: string;
    badge?: string;
    quote?: string;
    stars?: number;
    display_order?: number;
    is_active?: boolean;
  }
): Promise<{ testimonial: ClientTestimonial | null; source: "supabase" | "local" }> {
  const patch: Record<string, any> = {
    updated_at: new Date().toISOString(),
  };
  if (updates.name !== undefined) {
    patch.name = updates.name.trim();
    patch.initials = computeInitials(updates.name);
  }
  if (updates.role !== undefined) patch.role = updates.role.trim();
  if (updates.location !== undefined) patch.location = updates.location.trim();
  if (updates.badge !== undefined) patch.badge = updates.badge.trim();
  if (updates.quote !== undefined) patch.quote = updates.quote.trim();
  if (updates.stars !== undefined) {
    patch.stars = Math.min(5, Math.max(1, Number(updates.stars || 5)));
  }
  if (updates.display_order !== undefined) {
    patch.display_order = Number(updates.display_order) || 1;
  }
  if (updates.is_active !== undefined) patch.is_active = Boolean(updates.is_active);

  const sb = await supabaseTestimonialFetch<any[]>(
    `client_testimonials?id=eq.${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify(patch),
    }
  );

  if (sb.ok && Array.isArray(sb.data) && sb.data[0]) {
    return { testimonial: normalizeRow(sb.data[0], 0), source: "supabase" };
  }

  const local = readLocalTestimonials();
  const idx = local.findIndex((t) => t.id === id);
  if (idx === -1) {
    return { testimonial: null, source: sb.ok ? "supabase" : "local" };
  }
  const updated = normalizeRow({ ...local[idx], ...patch }, idx);
  local[idx] = updated;
  writeLocalTestimonials(local.sort((a, b) => a.display_order - b.display_order));
  return { testimonial: updated, source: "local" };
}

export async function deleteTestimonialRecord(
  id: string
): Promise<{ deleted: boolean; source: "supabase" | "local" }> {
  const sb = await supabaseTestimonialFetch<any[]>(
    `client_testimonials?id=eq.${encodeURIComponent(id)}`,
    {
      method: "DELETE",
      headers: { Prefer: "return=representation" },
    }
  );

  if (sb.ok && Array.isArray(sb.data) && sb.data.length > 0) {
    return { deleted: true, source: "supabase" };
  }

  const local = readLocalTestimonials();
  const next = local.filter((t) => t.id !== id);
  if (next.length !== local.length) {
    writeLocalTestimonials(next);
    return { deleted: true, source: "local" };
  }

  return { deleted: false, source: sb.ok ? "supabase" : "local" };
}
