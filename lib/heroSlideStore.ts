import fs from "fs";
import path from "path";
import { deleteImageFromImageKit } from "./imagekit";

export interface StoreHeroSlide {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  ctaText: string;
  ctaLink: string;
  image: string;
  status: "Active" | "Draft";
  order: number;
}

const HERO_SLIDES_PATH = path.join(process.cwd(), "data", "heroSlides.json");

export const DEFAULT_HERO_SLIDES: StoreHeroSlide[] = [
  {
    id: "SLIDE-1",
    badge: "SHK ENTERPRISES",
    title: "Wear Your Attitude",
    subtitle: "Upgrade your wardrobe with the latest trends and unmatched quality.",
    ctaText: "Shop Now",
    ctaLink: "/products",
    image: "/images/hero-image.png",
    status: "Active",
    order: 1,
  },
];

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

async function supabaseHeroFetch<T = any>(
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

function normalizeSlide(row: any, idx: number): StoreHeroSlide {
  return {
    id: String(row?.id || `SLIDE-${idx + 1}`),
    badge: String(row?.badge || "SHK ENTERPRISES"),
    title: String(row?.title || "Wear Your Attitude"),
    subtitle: String(row?.subtitle || ""),
    ctaText: String(row?.ctaText || row?.cta_text || "Shop Now"),
    ctaLink: String(row?.ctaLink || row?.cta_link || "/products"),
    image:
      row?.image !== undefined && row?.image !== null
        ? String(row.image)
        : "/images/hero-image.png",
    status: row?.status === "Draft" ? "Draft" : "Active",
    order: Number(row?.order ?? row?.display_order ?? idx + 1),
  };
}

function readLocalSlides(): StoreHeroSlide[] {
  try {
    if (fs.existsSync(HERO_SLIDES_PATH)) {
      const raw = fs.readFileSync(HERO_SLIDES_PATH, "utf8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed
          .map(normalizeSlide)
          .sort((a, b) => a.order - b.order);
      }
    }
  } catch {}
  return [...DEFAULT_HERO_SLIDES];
}

function writeLocalSlides(slides: StoreHeroSlide[]): void {
  const dir = path.dirname(HERO_SLIDES_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(HERO_SLIDES_PATH, JSON.stringify(slides, null, 2), "utf8");
}

export async function listHeroSlides(options?: {
  activeOnly?: boolean;
}): Promise<{ slides: StoreHeroSlide[]; source: "supabase" | "local" }> {
  const sb = await supabaseHeroFetch<any[]>(
    "hero_slides?select=*&order=display_order.asc,created_at.asc"
  );

  if (sb.ok && Array.isArray(sb.data)) {
    const normalized = sb.data
      .map(normalizeSlide)
      .sort((a, b) => a.order - b.order);
    const list = options?.activeOnly
      ? normalized.filter((s) => s.status === "Active")
      : normalized;
    return { slides: list, source: "supabase" };
  }

  const local = readLocalSlides();
  const list = options?.activeOnly
    ? local.filter((s) => s.status === "Active")
    : local;
  return { slides: list, source: "local" };
}

export async function upsertHeroSlideRecord(input: {
  id?: string;
  badge?: string;
  title: string;
  subtitle?: string;
  ctaText?: string;
  ctaLink?: string;
  image?: string;
  status?: "Active" | "Draft";
  order?: number;
}): Promise<{ slide: StoreHeroSlide; slides: StoreHeroSlide[]; source: "supabase" | "local" }> {
  const slideId = (input.id || "").trim() || "SLIDE-1";
  const nextOrder =
    input.order !== undefined && !Number.isNaN(Number(input.order))
      ? Number(input.order)
      : 1;

  const dbPayload = {
    id: slideId,
    badge: (input.badge || "SHK ENTERPRISES").trim(),
    title: input.title.trim(),
    subtitle: (input.subtitle || "").trim(),
    cta_text: (input.ctaText || "Shop Now").trim(),
    cta_link: (input.ctaLink || "/products").trim(),
    image: input.image !== undefined ? input.image.trim() : "",
    status: (input.status === "Draft" ? "Draft" : "Active") as "Active" | "Draft",
    display_order: nextOrder,
    updated_at: new Date().toISOString(),
  };

  const sb = await supabaseHeroFetch<any[]>(
    "hero_slides?on_conflict=id",
    {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=representation" },
      body: JSON.stringify(dbPayload),
    }
  );

  if (sb.ok && Array.isArray(sb.data) && sb.data[0]) {
    const updatedList = await listHeroSlides();
    return {
      slide: normalizeSlide(sb.data[0], 0),
      slides: updatedList.slides,
      source: "supabase",
    };
  }

  const localSlides = readLocalSlides();
  const normalizedSlide: StoreHeroSlide = {
    id: slideId,
    badge: dbPayload.badge,
    title: dbPayload.title,
    subtitle: dbPayload.subtitle,
    ctaText: dbPayload.cta_text,
    ctaLink: dbPayload.cta_link,
    image: dbPayload.image,
    status: dbPayload.status,
    order: dbPayload.display_order,
  };

  const idx = localSlides.findIndex((s) => s.id === slideId);
  if (idx >= 0) {
    localSlides[idx] = normalizedSlide;
  } else {
    localSlides.push(normalizedSlide);
  }
  const sorted = localSlides.sort((a, b) => a.order - b.order);
  writeLocalSlides(sorted);

  return { slide: normalizedSlide, slides: sorted, source: "local" };
}

export async function deleteHeroSlideRecord(id: string): Promise<{
  deleted: boolean;
  slides: StoreHeroSlide[];
  source: "supabase" | "local";
}> {
  const existing = await listHeroSlides();
  const target = existing.slides.find((s) => s.id === id);

  const sb = await supabaseHeroFetch<any[]>(
    `hero_slides?id=eq.${encodeURIComponent(id)}`,
    {
      method: "DELETE",
      headers: { Prefer: "return=representation" },
    }
  );

  if (target?.image && target.image.includes("ik.imagekit.io")) {
    deleteImageFromImageKit(target.image).catch(() => {});
  }

  if (sb.ok) {
    const remaining = await listHeroSlides();
    return { deleted: true, slides: remaining.slides, source: "supabase" };
  }

  const localSlides = readLocalSlides();
  const next = localSlides.filter((s) => s.id !== id);
  writeLocalSlides(next);
  return {
    deleted: next.length !== localSlides.length,
    slides: next,
    source: "local",
  };
}
