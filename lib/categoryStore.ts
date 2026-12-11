import fs from "fs";
import path from "path";
import { CLOTHING_CATEGORIES } from "@/data/products";

export interface StoreCategory {
  id: string;
  name: string;
  brand: string;
  slug: string;
  description: string;
  image: string;
  product_count: number;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

const LEGACY_AUTO_IDS = new Set(["battery", "piston", "liner", "valves"]);
const LOCAL_CATEGORY_STORE_PATH = path.join(
  process.cwd(),
  "data",
  "categoriesStore.json"
);

export const DEFAULT_CLOTHING_CATEGORIES: StoreCategory[] =
  CLOTHING_CATEGORIES.map((cat, idx) => ({
    id: cat.id,
    name: cat.label,
    brand: "SHK Enterprises",
    slug: cat.id,
    description: "",
    image: cat.image,
    product_count: 0,
    display_order: idx + 1,
    is_active: true,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
  }));

export function slugifyCategory(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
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

async function supabaseCategoryFetch<T = any>(
  tablePath: string,
  init: RequestInit = {}
): Promise<{ ok: boolean; status: number; data: T | null; errorText?: string }> {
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

    if (!res.ok) {
      const errorText = await res.text().catch(() => "");
      return { ok: false, status: res.status, data: null, errorText };
    }

    if (res.status === 204) {
      return { ok: true, status: 204, data: null };
    }

    const data = (await res.json()) as T;
    return { ok: true, status: res.status, data };
  } catch {
    return { ok: false, status: 0, data: null };
  }
}

function normalizeRow(row: any, index: number): StoreCategory {
  return {
    id: String(row.id || row.slug || `cat-${index}`),
    name: String(row.name || row.label || "Category"),
    brand: String(row.brand || "SHK Enterprises"),
    slug: String(row.slug || row.id || `cat-${index}`),
    description: String(row.description || ""),
    image: String(row.image || "/images/polo-street-editorial.jpeg"),
    product_count: Number(row.product_count ?? 0),
    display_order: Number(row.display_order ?? index + 1),
    is_active: row.is_active === undefined ? true : Boolean(row.is_active),
    created_at: String(row.created_at || new Date().toISOString()),
    updated_at: String(row.updated_at || row.created_at || new Date().toISOString()),
  };
}

function readLocalCategories(): StoreCategory[] {
  try {
    if (fs.existsSync(LOCAL_CATEGORY_STORE_PATH)) {
      const raw = fs.readFileSync(LOCAL_CATEGORY_STORE_PATH, "utf8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.categories)) {
        return parsed.categories.map((c: any, idx: number) => normalizeRow(c, idx));
      }
    }
  } catch {}
  writeLocalCategories(DEFAULT_CLOTHING_CATEGORIES);
  return [...DEFAULT_CLOTHING_CATEGORIES];
}

function writeLocalCategories(categories: StoreCategory[]): void {
  const dir = path.dirname(LOCAL_CATEGORY_STORE_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(
    LOCAL_CATEGORY_STORE_PATH,
    JSON.stringify({ categories }, null, 2),
    "utf8"
  );
}

export async function listCategories(options?: {
  activeOnly?: boolean;
}): Promise<{ categories: StoreCategory[]; source: "supabase" | "local" }> {
  const sb = await supabaseCategoryFetch<any[]>(
    "categories?select=*&order=display_order.asc,created_at.asc"
  );

  if (sb.ok && Array.isArray(sb.data)) {
    const cleaned = sb.data
      .filter((row) => !LEGACY_AUTO_IDS.has(String(row.id || "").toLowerCase()))
      .map((row, idx) => normalizeRow(row, idx))
      .sort((a, b) => a.display_order - b.display_order);

    // If database only had legacy rows or has not been seeded yet, return default clothing rows
    if (sb.data.length > 0 && cleaned.length === 0) {
      const defaults = options?.activeOnly
        ? DEFAULT_CLOTHING_CATEGORIES.filter((c) => c.is_active)
        : DEFAULT_CLOTHING_CATEGORIES;
      return { categories: defaults, source: "local" };
    }

    const filtered = options?.activeOnly
      ? cleaned.filter((c) => c.is_active)
      : cleaned;
    return { categories: filtered, source: "supabase" };
  }

  const local = readLocalCategories().sort(
    (a, b) => a.display_order - b.display_order
  );
  const filtered = options?.activeOnly ? local.filter((c) => c.is_active) : local;
  return { categories: filtered, source: "local" };
}

export async function createCategoryRecord(input: {
  name: string;
  slug?: string;
  description?: string;
  image?: string;
  display_order?: number;
  is_active?: boolean;
}): Promise<{ ok: true; category: StoreCategory } | { ok: false; status: number; error: string }> {
  const name = input.name.trim();
  const slug = slugifyCategory(input.slug || name);
  if (name.length < 2) {
    return { ok: false, status: 400, error: "Category name must be at least 2 characters." };
  }
  if (!slug) {
    return { ok: false, status: 400, error: "Please provide a valid category slug." };
  }

  const now = new Date().toISOString();
  const record: StoreCategory = {
    id: slug,
    name,
    brand: "SHK Enterprises",
    slug,
    description: (input.description || "").trim(),
    image: (input.image || "").trim(),
    product_count: 0,
    display_order: Number.isFinite(input.display_order) ? Number(input.display_order) : 99,
    is_active: input.is_active !== undefined ? Boolean(input.is_active) : true,
    created_at: now,
    updated_at: now,
  };

  const sb = await supabaseCategoryFetch<any[]>("categories", {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify(record),
  });

  if (sb.ok && Array.isArray(sb.data) && sb.data[0]) {
    return { ok: true, category: normalizeRow(sb.data[0], 0) };
  }

  if (sb.status === 409) {
    return {
      ok: false,
      status: 409,
      error: `Category '${slug}' already exists.`,
    };
  }

  // Fallback to local store if categories_schema.sql has not been executed in Supabase yet
  const local = readLocalCategories();
  if (local.some((c) => c.id === slug || c.slug === slug)) {
    return {
      ok: false,
      status: 409,
      error: `Category '${slug}' already exists.`,
    };
  }
  local.push(record);
  writeLocalCategories(local);
  return { ok: true, category: record };
}

export async function updateCategoryRecord(
  id: string,
  updates: {
    name?: string;
    slug?: string;
    description?: string;
    image?: string;
    display_order?: number;
    is_active?: boolean;
  }
): Promise<{ ok: true; category: StoreCategory } | { ok: false; status: number; error: string }> {
  const now = new Date().toISOString();
  const patch: Record<string, any> = { updated_at: now };

  if (updates.name !== undefined) {
    const trimmed = updates.name.trim();
    if (trimmed.length < 2) {
      return { ok: false, status: 400, error: "Category name must be at least 2 characters." };
    }
    patch.name = trimmed;
  }
  if (updates.slug !== undefined) {
    const cleanSlug = slugifyCategory(updates.slug);
    if (!cleanSlug) {
      return { ok: false, status: 400, error: "Invalid category slug." };
    }
    patch.slug = cleanSlug;
  }
  if (updates.description !== undefined) {
    patch.description = updates.description.trim();
  }
  if (updates.image !== undefined) {
    patch.image = updates.image.trim();
  }
  if (updates.display_order !== undefined && Number.isFinite(updates.display_order)) {
    patch.display_order = Number(updates.display_order);
  }
  if (updates.is_active !== undefined) {
    patch.is_active = Boolean(updates.is_active);
  }

  const sb = await supabaseCategoryFetch<any[]>(
    `categories?id=eq.${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify(patch),
    }
  );

  if (sb.ok && Array.isArray(sb.data)) {
    if (sb.data.length === 0) {
      return { ok: false, status: 404, error: "Category not found." };
    }
    return { ok: true, category: normalizeRow(sb.data[0], 0) };
  }

  if (sb.status === 409) {
    return { ok: false, status: 409, error: "Another category already uses that slug." };
  }

  const local = readLocalCategories();
  const idx = local.findIndex((c) => c.id === id);
  if (idx === -1) {
    return { ok: false, status: 404, error: "Category not found." };
  }
  if (patch.slug && local.some((c, i) => i !== idx && c.slug === patch.slug)) {
    return { ok: false, status: 409, error: "Another category already uses that slug." };
  }
  const updated = normalizeRow({ ...local[idx], ...patch }, idx);
  local[idx] = updated;
  writeLocalCategories(local);
  return { ok: true, category: updated };
}

export async function deleteCategoryRecord(
  id: string
): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  const sb = await supabaseCategoryFetch<any[]>(
    `categories?id=eq.${encodeURIComponent(id)}`,
    {
      method: "DELETE",
      headers: { Prefer: "return=representation" },
    }
  );

  if (sb.ok) {
    return { ok: true };
  }

  const local = readLocalCategories();
  const next = local.filter((c) => c.id !== id);
  if (next.length === local.length) {
    return { ok: false, status: 404, error: "Category not found." };
  }
  writeLocalCategories(next);
  return { ok: true };
}
