import fs from "fs";
import path from "path";
import crypto from "crypto";

export const ORDER_STATUSES = [
  "Pending",
  "Processing",
  "Dispatched",
  "Delivered",
  "Cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface OrderItemRecord {
  productId: string;
  slug: string;
  title: string;
  image: string;
  price: number;
  quantity: number;
  category?: string;
  size?: string;
}

export interface StoreOrder {
  id: string;
  order_number: string;
  user_id: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  delivery_method: "standard" | "express";
  payment_method: "upi" | "cod" | "card";
  subtotal: number;
  discount: number;
  shipping_fee: number;
  total: number;
  status: OrderStatus;
  tracking_number: string | null;
  items: OrderItemRecord[];
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateOrderInput {
  orderNumber?: string;
  userId?: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  deliveryMethod?: "standard" | "express";
  paymentMethod?: "upi" | "cod" | "card";
  subtotal: number;
  discount?: number;
  shippingFee?: number;
  total: number;
  items: any[];
  notes?: string | null;
}

const LOCAL_ORDER_STORE_PATH = path.join(process.cwd(), "data", "ordersStore.json");

export function isValidOrderStatus(value: string): value is OrderStatus {
  return (ORDER_STATUSES as readonly string[]).includes(value);
}

export function normalizeOrderStatus(value: unknown): OrderStatus {
  const raw = String(value || "").trim();
  const match = ORDER_STATUSES.find(
    (s) => s.toLowerCase() === raw.toLowerCase()
  );
  return match || "Pending";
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

async function supabaseOrderFetch<T = any>(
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

export function normalizeOrderItems(rawItems: unknown): OrderItemRecord[] {
  if (!Array.isArray(rawItems)) return [];
  return rawItems.map((entry: any, idx: number) => {
    const prod = entry?.product && typeof entry.product === "object" ? entry.product : null;
    return {
      productId: String(entry?.productId || prod?.id || entry?.id || `item-${idx}`),
      slug: String(entry?.slug || prod?.slug || ""),
      title: String(entry?.title || entry?.name || prod?.title || "SHK Garment"),
      image: String(
        entry?.image || prod?.image || "/images/polo-street-editorial.jpeg"
      ),
      price: Math.max(0, Number(entry?.price ?? prod?.price ?? 0) || 0),
      quantity: Math.max(1, Number(entry?.quantity ?? entry?.qty ?? 1) || 1),
      category: entry?.category || prod?.category || undefined,
      size: entry?.size ? String(entry.size) : undefined,
    };
  });
}

function normalizeOrderRow(row: any): StoreOrder {
  const now = new Date().toISOString();
  return {
    id: String(row?.id || row?.order_number || crypto.randomUUID()),
    order_number: String(row?.order_number || row?.id || ""),
    user_id: row?.user_id ? String(row.user_id) : null,
    customer_name: String(row?.customer_name || "Guest Customer"),
    customer_email: String(row?.customer_email || "").toLowerCase(),
    customer_phone: String(row?.customer_phone || ""),
    address: String(row?.address || ""),
    city: String(row?.city || ""),
    state: String(row?.state || ""),
    pincode: String(row?.pincode || ""),
    delivery_method: row?.delivery_method === "express" ? "express" : "standard",
    payment_method:
      row?.payment_method === "cod"
        ? "cod"
        : row?.payment_method === "card"
        ? "card"
        : "upi",
    subtotal: Number(row?.subtotal || 0),
    discount: Number(row?.discount || 0),
    shipping_fee: Number(row?.shipping_fee || 0),
    total: Number(row?.total || 0),
    status: normalizeOrderStatus(row?.status),
    tracking_number: row?.tracking_number ? String(row.tracking_number) : null,
    items: normalizeOrderItems(row?.items),
    notes: row?.notes ? String(row.notes) : null,
    created_at: String(row?.created_at || now),
    updated_at: String(row?.updated_at || row?.created_at || now),
  };
}

function readLocalOrders(): StoreOrder[] {
  try {
    if (fs.existsSync(LOCAL_ORDER_STORE_PATH)) {
      const raw = fs.readFileSync(LOCAL_ORDER_STORE_PATH, "utf8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed?.orders)) {
        return parsed.orders
          .map(normalizeOrderRow)
          .sort(
            (a: StoreOrder, b: StoreOrder) =>
              new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          );
      }
    }
  } catch {}
  return [];
}

function writeLocalOrders(orders: StoreOrder[]): void {
  const dir = path.dirname(LOCAL_ORDER_STORE_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(
    LOCAL_ORDER_STORE_PATH,
    JSON.stringify({ orders }, null, 2),
    "utf8"
  );
}

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value
  );
}

export async function listOrders(): Promise<{
  orders: StoreOrder[];
  source: "supabase" | "local";
}> {
  const sb = await supabaseOrderFetch<any[]>(
    "orders?select=*&order=created_at.desc"
  );
  if (sb.ok && Array.isArray(sb.data)) {
    return {
      orders: sb.data.map(normalizeOrderRow),
      source: "supabase",
    };
  }

  return {
    orders: readLocalOrders(),
    source: "local",
  };
}

export async function listUserOrders(params: {
  userId?: string | null;
  email?: string | null;
}): Promise<{ orders: StoreOrder[]; source: "supabase" | "local" }> {
  const userId = String(params.userId || "").trim();
  const email = String(params.email || "").trim().toLowerCase();

  if (!userId && !email) {
    return { orders: [], source: "local" };
  }

  const clauses: string[] = [];
  if (userId) clauses.push(`user_id.eq.${encodeURIComponent(userId)}`);
  if (email) clauses.push(`customer_email.eq.${encodeURIComponent(email)}`);

  const sb = await supabaseOrderFetch<any[]>(
    `orders?or=(${clauses.join(",")})&order=created_at.desc`
  );

  if (sb.ok && Array.isArray(sb.data)) {
    return {
      orders: sb.data.map(normalizeOrderRow),
      source: "supabase",
    };
  }

  const local = readLocalOrders().filter((ord) => {
    const matchesId = Boolean(userId && ord.user_id && ord.user_id === userId);
    const matchesEmail = Boolean(
      email && ord.customer_email.toLowerCase() === email
    );
    return matchesId || matchesEmail;
  });

  return { orders: local, source: "local" };
}

export async function getOrderByNumberRecord(
  orderNumber: string
): Promise<{ order: StoreOrder | null; source: "supabase" | "local" }> {
  const cleanNum = orderNumber.trim().toUpperCase();
  if (!cleanNum) return { order: null, source: "local" };

  const sb = await supabaseOrderFetch<any[]>(
    `orders?order_number=eq.${encodeURIComponent(cleanNum)}&limit=1`
  );
  if (sb.ok && Array.isArray(sb.data)) {
    return {
      order: sb.data[0] ? normalizeOrderRow(sb.data[0]) : null,
      source: "supabase",
    };
  }

  const match = readLocalOrders().find(
    (o) => o.order_number.toUpperCase() === cleanNum
  );
  return { order: match || null, source: "local" };
}

export async function createOrderRecord(input: CreateOrderInput): Promise<{
  order: StoreOrder;
  source: "supabase" | "local";
}> {
  const now = new Date().toISOString();
  const orderNumber =
    (input.orderNumber || "").trim().toUpperCase() ||
    `SHK-${Math.floor(100000 + Math.random() * 900000)}`;
  const normalizedItems = normalizeOrderItems(input.items);

  const dbPayload = {
    order_number: orderNumber,
    user_id: input.userId || null,
    customer_name: input.customerName.trim(),
    customer_email: input.customerEmail.trim().toLowerCase(),
    customer_phone: input.customerPhone.trim(),
    address: input.address.trim(),
    city: input.city.trim(),
    state: input.state.trim(),
    pincode: input.pincode.trim(),
    delivery_method: input.deliveryMethod === "express" ? "express" : "standard",
    payment_method:
      input.paymentMethod === "cod"
        ? "cod"
        : input.paymentMethod === "card"
        ? "card"
        : "upi",
    subtotal: Number(input.subtotal || 0),
    discount: Number(input.discount || 0),
    shipping_fee: Number(input.shippingFee || 0),
    total: Number(input.total || 0),
    status: "Pending" as OrderStatus,
    tracking_number: null,
    items: normalizedItems,
    notes: input.notes?.trim() || null,
    created_at: now,
    updated_at: now,
  };

  const sb = await supabaseOrderFetch<any[]>("orders", {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify(dbPayload),
  });

  if (sb.ok && Array.isArray(sb.data) && sb.data[0]) {
    return {
      order: normalizeOrderRow(sb.data[0]),
      source: "supabase",
    };
  }

  const localOrder = normalizeOrderRow({
    id: crypto.randomUUID(),
    ...dbPayload,
  });

  const existing = readLocalOrders();
  writeLocalOrders([localOrder, ...existing]);

  return {
    order: localOrder,
    source: "local",
  };
}

export async function updateOrderStatusRecord(
  idOrOrderNumber: string,
  updates: {
    status: OrderStatus;
    tracking_number?: string | null;
    notes?: string | null;
  }
): Promise<{
  order: StoreOrder | null;
  source: "supabase" | "local";
  error?: string;
}> {
  const key = idOrOrderNumber.trim();
  const now = new Date().toISOString();

  const patchPayload: Record<string, any> = {
    status: updates.status,
    updated_at: now,
  };
  if (updates.tracking_number !== undefined) {
    patchPayload.tracking_number = updates.tracking_number
      ? updates.tracking_number.trim()
      : null;
  }
  if (updates.notes !== undefined) {
    patchPayload.notes = updates.notes ? updates.notes.trim() : null;
  }

  const filterColumn = isUuid(key) ? "id" : "order_number";
  const sb = await supabaseOrderFetch<any[]>(
    `orders?${filterColumn}=eq.${encodeURIComponent(key)}`,
    {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify(patchPayload),
    }
  );

  if (sb.ok && Array.isArray(sb.data) && sb.data[0]) {
    return {
      order: normalizeOrderRow(sb.data[0]),
      source: "supabase",
    };
  }

  const localOrders = readLocalOrders();
  const idx = localOrders.findIndex(
    (o) =>
      o.id === key || o.order_number.toUpperCase() === key.toUpperCase()
  );

  if (idx === -1) {
    return {
      order: null,
      source: sb.ok ? "supabase" : "local",
      error: "Order not found.",
    };
  }

  const updated = normalizeOrderRow({
    ...localOrders[idx],
    ...patchPayload,
  });
  localOrders[idx] = updated;
  writeLocalOrders(localOrders);

  return {
    order: updated,
    source: "local",
  };
}

export async function deleteOrderRecord(idOrOrderNumber: string): Promise<{
  deleted: boolean;
  source: "supabase" | "local";
  error?: string;
}> {
  const key = idOrOrderNumber.trim();
  const filterColumn = isUuid(key) ? "id" : "order_number";

  const sb = await supabaseOrderFetch<any[]>(
    `orders?${filterColumn}=eq.${encodeURIComponent(key)}`,
    {
      method: "DELETE",
      headers: { Prefer: "return=representation" },
    }
  );

  if (sb.ok) {
    const deletedCount = Array.isArray(sb.data) ? sb.data.length : 0;
    if (deletedCount > 0) {
      return { deleted: true, source: "supabase" };
    }
  }

  const localOrders = readLocalOrders();
  const next = localOrders.filter(
    (o) =>
      o.id !== key && o.order_number.toUpperCase() !== key.toUpperCase()
  );

  if (next.length !== localOrders.length) {
    writeLocalOrders(next);
    return { deleted: true, source: "local" };
  }

  return {
    deleted: false,
    source: sb.ok ? "supabase" : "local",
    error: "Order not found.",
  };
}
