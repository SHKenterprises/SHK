import fs from "fs";
import path from "path";
import { Product, PRODUCTS } from "@/data/products";

export interface StoreProduct extends Product {
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

const LEGACY_AUTO_IDS = new Set([
  "nex-12v4ah",
  "nex-12v5ah",
  "fuji-piston-100",
  "fuji-piston-150",
  "fuji-liner-100",
  "fuji-valves-set",
]);

const LOCAL_PRODUCT_STORE_PATH = path.join(
  process.cwd(),
  "data",
  "productsStore.json"
);

export const DEFAULT_STORE_PRODUCTS: StoreProduct[] = PRODUCTS.map((p) => ({
  ...p,
  is_active: true,
  created_at: "2026-01-01T00:00:00.000Z",
  updated_at: "2026-01-01T00:00:00.000Z",
}));

export function slugifyProduct(input: string): string {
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

async function supabaseProductFetch<T = any>(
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

    if (!res.ok) {
      return { ok: false, status: res.status, data: null };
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

function mapDbRowToProduct(row: any): StoreProduct {
  const price = Number(row.price ?? 0);
  const originalPrice = Number(row.original_price ?? row.originalPrice ?? price);
  const discount =
    row.discount !== undefined
      ? Number(row.discount)
      : originalPrice > price && originalPrice > 0
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : 0;
  const image = String(row.image || "");
  const gallery = Array.isArray(row.gallery)
    ? row.gallery
    : image
    ? [image]
    : [];
  const stock = Number(row.stock ?? 0);

  return {
    id: String(row.id),
    slug: String(row.slug || row.id),
    category: String(row.category || "mens"),
    brand: String(row.brand || "SHK Enterprises"),
    title: String(row.title || "Untitled Product"),
    shortDesc: String(row.short_desc ?? row.shortDesc ?? ""),
    description: String(row.description || ""),
    price,
    originalPrice,
    discount,
    image,
    gallery,
    badge: String(row.badge || (discount > 0 ? `${discount}% OFF` : "")),
    meta: String(row.meta || ""),
    specs: Array.isArray(row.specs) ? row.specs : [],
    specDetails:
      row.spec_details || row.specDetails || {},
    oemTag: String(row.oem_tag ?? row.oemTag ?? ""),
    stock,
    inStock:
      row.in_stock !== undefined
        ? Boolean(row.in_stock)
        : row.inStock !== undefined
        ? Boolean(row.inStock)
        : stock > 0,
    rating: Number(row.rating ?? 4.9),
    reviewsCount: Number(row.reviews_count ?? row.reviewsCount ?? 0),
    compatibleBikes: Array.isArray(row.compatible_bikes)
      ? row.compatible_bikes
      : Array.isArray(row.compatibleBikes)
      ? row.compatibleBikes
      : ["Size S", "Size M", "Size L", "Size XL"],
    warranty: String(row.warranty || "7-Day Easy Return & Size Exchange"),
    wholesaleTiers: Array.isArray(row.wholesale_tiers)
      ? row.wholesale_tiers
      : Array.isArray(row.wholesaleTiers)
      ? row.wholesaleTiers
      : [],
    is_active: row.is_active === undefined ? true : Boolean(row.is_active),
    created_at: String(row.created_at || new Date().toISOString()),
    updated_at: String(row.updated_at || row.created_at || new Date().toISOString()),
  };
}

function mapProductToDbRow(p: StoreProduct) {
  return {
    id: p.id,
    slug: p.slug,
    category: p.category,
    brand: p.brand,
    title: p.title,
    short_desc: p.shortDesc,
    description: p.description,
    price: p.price,
    original_price: p.originalPrice,
    discount: p.discount,
    image: p.image,
    gallery: p.gallery,
    badge: p.badge,
    meta: p.meta,
    specs: p.specs,
    spec_details: p.specDetails,
    oem_tag: p.oemTag,
    stock: p.stock,
    in_stock: p.inStock,
    rating: p.rating,
    reviews_count: p.reviewsCount,
    compatible_bikes: p.compatibleBikes,
    warranty: p.warranty,
    wholesale_tiers: p.wholesaleTiers,
    is_active: p.is_active,
    created_at: p.created_at,
    updated_at: p.updated_at,
  };
}

function readLocalProducts(): StoreProduct[] {
  try {
    if (fs.existsSync(LOCAL_PRODUCT_STORE_PATH)) {
      const raw = fs.readFileSync(LOCAL_PRODUCT_STORE_PATH, "utf8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.products)) {
        return parsed.products.map(mapDbRowToProduct);
      }
    }
  } catch {}
  writeLocalProducts(DEFAULT_STORE_PRODUCTS);
  return [...DEFAULT_STORE_PRODUCTS];
}

function writeLocalProducts(products: StoreProduct[]): void {
  const dir = path.dirname(LOCAL_PRODUCT_STORE_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(
    LOCAL_PRODUCT_STORE_PATH,
    JSON.stringify({ products }, null, 2),
    "utf8"
  );
}

export async function listProducts(options?: {
  activeOnly?: boolean;
  category?: string;
}): Promise<{ products: StoreProduct[]; source: "supabase" | "local" }> {
  const sb = await supabaseProductFetch<any[]>(
    "products?select=*&order=created_at.desc"
  );

  if (sb.ok && Array.isArray(sb.data)) {
    const cleaned = sb.data
      .filter((row) => !LEGACY_AUTO_IDS.has(String(row.id || "").toLowerCase()))
      .map(mapDbRowToProduct);

    if (sb.data.length > 0 && cleaned.length === 0) {
      let defaults = options?.activeOnly
        ? DEFAULT_STORE_PRODUCTS.filter((p) => p.is_active)
        : DEFAULT_STORE_PRODUCTS;
      if (options?.category && options.category !== "all") {
        defaults = defaults.filter(
          (p) => p.category.toLowerCase() === options.category!.toLowerCase()
        );
      }
      return { products: defaults, source: "local" };
    }

    let list = options?.activeOnly ? cleaned.filter((p) => p.is_active) : cleaned;
    if (options?.category && options.category !== "all") {
      list = list.filter(
        (p) => p.category.toLowerCase() === options.category!.toLowerCase()
      );
    }
    return { products: list, source: "supabase" };
  }

  let local = readLocalProducts();
  if (options?.activeOnly) {
    local = local.filter((p) => p.is_active);
  }
  if (options?.category && options.category !== "all") {
    local = local.filter(
      (p) => p.category.toLowerCase() === options.category!.toLowerCase()
    );
  }
  return { products: local, source: "local" };
}

export async function getProductRecordBySlug(
  slug: string
): Promise<StoreProduct | null> {
  const { products } = await listProducts({ activeOnly: false });
  return products.find((p) => p.slug === slug) || null;
}

export async function createProductRecord(input: {
  title: string;
  slug?: string;
  category: string;
  price: number;
  originalPrice?: number;
  image?: string;
  shortDesc?: string;
  description?: string;
  stock?: number;
  sizes?: string[];
  is_active?: boolean;
}): Promise<
  { ok: true; product: StoreProduct } | { ok: false; status: number; error: string }
> {
  const title = input.title.trim();
  const category = input.category.trim();
  const slug = slugifyProduct(input.slug || title);

  if (title.length < 2) {
    return { ok: false, status: 400, error: "Product title must be at least 2 characters." };
  }
  if (!category) {
    return { ok: false, status: 400, error: "Please select a category." };
  }
  if (!slug) {
    return { ok: false, status: 400, error: "Please provide a valid URL slug." };
  }
  if (!Number.isFinite(input.price) || input.price <= 0) {
    return { ok: false, status: 400, error: "Please enter a valid selling price." };
  }

  const price = Math.round(Number(input.price));
  const origRaw = Number(input.originalPrice);
  const originalPrice =
    Number.isFinite(origRaw) && origRaw >= price ? Math.round(origRaw) : price;
  const discount =
    originalPrice > price
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : 0;
  const stock =
    Number.isFinite(input.stock) && Number(input.stock) >= 0
      ? Math.round(Number(input.stock))
      : 25;
  const image = (input.image || "").trim();
  const sizes =
    Array.isArray(input.sizes) && input.sizes.length > 0
      ? input.sizes
      : ["Size S", "Size M", "Size L", "Size XL"];
  const now = new Date().toISOString();

  const record: StoreProduct = {
    id: `shk-${slug}-${Date.now().toString(36)}`,
    slug,
    category,
    brand: "SHK Enterprises",
    title,
    shortDesc: (input.shortDesc || "").trim(),
    description: (input.description || "").trim(),
    price,
    originalPrice,
    discount,
    image,
    gallery: image ? [image] : [],
    badge: discount > 0 ? `${discount}% OFF` : "",
    meta: category,
    specs: ["100% Cotton", ...sizes.slice(0, 2)],
    specDetails: {
      Category: category,
      Sizes: sizes.join(", "),
    },
    oemTag: "New Arrival",
    stock,
    inStock: stock > 0,
    rating: 4.9,
    reviewsCount: 0,
    compatibleBikes: sizes,
    warranty: "7-Day Easy Return & Size Exchange",
    wholesaleTiers: [],
    is_active: input.is_active !== undefined ? Boolean(input.is_active) : true,
    created_at: now,
    updated_at: now,
  };

  const sb = await supabaseProductFetch<any[]>("products", {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify(mapProductToDbRow(record)),
  });

  if (sb.ok && Array.isArray(sb.data) && sb.data[0]) {
    return { ok: true, product: mapDbRowToProduct(sb.data[0]) };
  }

  if (sb.status === 409) {
    return { ok: false, status: 409, error: `Slug '${slug}' already exists.` };
  }

  const local = readLocalProducts();
  if (local.some((p) => p.slug === slug)) {
    return { ok: false, status: 409, error: `Slug '${slug}' already exists.` };
  }
  local.unshift(record);
  writeLocalProducts(local);
  return { ok: true, product: record };
}

export async function updateProductRecord(
  id: string,
  updates: {
    title?: string;
    slug?: string;
    category?: string;
    price?: number;
    originalPrice?: number;
    image?: string;
    shortDesc?: string;
    description?: string;
    stock?: number;
    sizes?: string[];
    is_active?: boolean;
  }
): Promise<
  { ok: true; product: StoreProduct } | { ok: false; status: number; error: string }
> {
  const now = new Date().toISOString();
  const patch: Record<string, any> = { updated_at: now };

  if (updates.title !== undefined) {
    const trimmed = updates.title.trim();
    if (trimmed.length < 2) {
      return { ok: false, status: 400, error: "Product title must be at least 2 characters." };
    }
    patch.title = trimmed;
  }
  if (updates.slug !== undefined) {
    const cleanSlug = slugifyProduct(updates.slug);
    if (!cleanSlug) {
      return { ok: false, status: 400, error: "Invalid URL slug." };
    }
    patch.slug = cleanSlug;
  }
  if (updates.category !== undefined) {
    patch.category = updates.category.trim();
    patch.meta = updates.category.trim();
  }
  if (updates.price !== undefined && Number.isFinite(updates.price)) {
    if (updates.price <= 0) {
      return { ok: false, status: 400, error: "Price must be greater than 0." };
    }
    patch.price = Math.round(Number(updates.price));
  }
  if (updates.originalPrice !== undefined && Number.isFinite(updates.originalPrice)) {
    patch.original_price = Math.round(Number(updates.originalPrice));
  }
  if (patch.price !== undefined || patch.original_price !== undefined) {
    const effectivePrice = patch.price ?? updates.price;
    const effectiveOrig = patch.original_price ?? updates.originalPrice ?? effectivePrice;
    if (effectivePrice && effectiveOrig && effectiveOrig > effectivePrice) {
      const pct = Math.round(((effectiveOrig - effectivePrice) / effectiveOrig) * 100);
      patch.discount = pct;
      patch.badge = `${pct}% OFF`;
    } else {
      patch.discount = 0;
      patch.badge = "";
    }
  }
  if (updates.image !== undefined) {
    const img = updates.image.trim();
    patch.image = img;
    patch.gallery = img ? [img] : [];
  }
  if (updates.shortDesc !== undefined) {
    patch.short_desc = updates.shortDesc.trim();
  }
  if (updates.description !== undefined) {
    patch.description = updates.description.trim();
  }
  if (updates.stock !== undefined && Number.isFinite(updates.stock)) {
    const stk = Math.max(0, Math.round(Number(updates.stock)));
    patch.stock = stk;
    patch.in_stock = stk > 0;
  }
  if (updates.sizes !== undefined) {
    patch.compatible_bikes = updates.sizes;
  }
  if (updates.is_active !== undefined) {
    patch.is_active = Boolean(updates.is_active);
  }

  const sb = await supabaseProductFetch<any[]>(
    `products?id=eq.${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify(patch),
    }
  );

  if (sb.ok && Array.isArray(sb.data)) {
    if (sb.data.length === 0) {
      return { ok: false, status: 404, error: "Product not found." };
    }
    return { ok: true, product: mapDbRowToProduct(sb.data[0]) };
  }

  if (sb.status === 409) {
    return { ok: false, status: 409, error: "Another product already uses that slug." };
  }

  const local = readLocalProducts();
  const idx = local.findIndex((p) => p.id === id);
  if (idx === -1) {
    return { ok: false, status: 404, error: "Product not found." };
  }
  if (patch.slug && local.some((p, i) => i !== idx && p.slug === patch.slug)) {
    return { ok: false, status: 409, error: "Another product already uses that slug." };
  }
  const merged = mapDbRowToProduct({ ...mapProductToDbRow(local[idx]), ...patch });
  local[idx] = merged;
  writeLocalProducts(local);
  return { ok: true, product: merged };
}

export async function deleteProductRecord(
  id: string
): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  const sb = await supabaseProductFetch<any[]>(
    `products?id=eq.${encodeURIComponent(id)}`,
    {
      method: "DELETE",
      headers: { Prefer: "return=representation" },
    }
  );

  if (sb.ok) {
    return { ok: true };
  }

  const local = readLocalProducts();
  const next = local.filter((p) => p.id !== id);
  if (next.length === local.length) {
    return { ok: false, status: 404, error: "Product not found." };
  }
  writeLocalProducts(next);
  return { ok: true };
}
