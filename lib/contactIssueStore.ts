import fs from "fs";
import path from "path";
import crypto from "crypto";

export const ISSUE_STATUSES = ["Open", "In Progress", "Resolved"] as const;
export type IssueStatus = (typeof ISSUE_STATUSES)[number];

export interface ContactIssueRecord {
  id: string;
  ticket_number: string;
  user_id: string | null;
  name: string;
  email: string;
  phone: string;
  category: string;
  order_number: string;
  subject: string;
  message: string;
  status: IssueStatus;
  admin_notes: string;
  created_at: string;
  updated_at: string;
}

const LOCAL_ISSUES_PATH = path.join(
  process.cwd(),
  "data",
  "contactIssuesStore.json"
);

export function isValidIssueStatus(val: string): val is IssueStatus {
  return (ISSUE_STATUSES as readonly string[]).includes(val);
}

function normalizeStatus(val: unknown): IssueStatus {
  const raw = String(val || "").trim().toLowerCase();
  const match = ISSUE_STATUSES.find((s) => s.toLowerCase() === raw);
  return match || "Open";
}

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

async function supabaseIssueFetch<T = any>(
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

function normalizeIssueRow(row: any): ContactIssueRecord {
  const now = new Date().toISOString();
  return {
    id: String(row?.id || crypto.randomUUID()),
    ticket_number: String(
      row?.ticket_number || `TKT-${Math.floor(100000 + Math.random() * 900000)}`
    ),
    user_id: row?.user_id ? String(row.user_id) : null,
    name: String(row?.name || ""),
    email: String(row?.email || "").toLowerCase(),
    phone: String(row?.phone || ""),
    category: String(row?.category || "Order & Delivery Issue"),
    order_number: String(row?.order_number || ""),
    subject: String(row?.subject || ""),
    message: String(row?.message || ""),
    status: normalizeStatus(row?.status),
    admin_notes: String(row?.admin_notes || ""),
    created_at: String(row?.created_at || now),
    updated_at: String(row?.updated_at || row?.created_at || now),
  };
}

function readLocalIssues(): ContactIssueRecord[] {
  try {
    if (fs.existsSync(LOCAL_ISSUES_PATH)) {
      const raw = fs.readFileSync(LOCAL_ISSUES_PATH, "utf8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed?.issues)) {
        return parsed.issues
          .map(normalizeIssueRow)
          .sort(
            (a: ContactIssueRecord, b: ContactIssueRecord) =>
              new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          );
      }
    }
  } catch {}
  return [];
}

function writeLocalIssues(issues: ContactIssueRecord[]): void {
  const dir = path.dirname(LOCAL_ISSUES_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(
    LOCAL_ISSUES_PATH,
    JSON.stringify({ issues }, null, 2),
    "utf8"
  );
}

export async function listContactIssues(): Promise<{
  issues: ContactIssueRecord[];
  source: "supabase" | "local";
}> {
  const sb = await supabaseIssueFetch<any[]>(
    "contact_issues?select=*&order=created_at.desc"
  );
  if (sb.ok && Array.isArray(sb.data)) {
    return {
      issues: sb.data.map(normalizeIssueRow),
      source: "supabase",
    };
  }
  return {
    issues: readLocalIssues(),
    source: "local",
  };
}

export async function createContactIssueRecord(input: {
  userId?: string | null;
  name: string;
  email: string;
  phone?: string;
  category?: string;
  orderNumber?: string;
  subject: string;
  message: string;
}): Promise<{ issue: ContactIssueRecord; source: "supabase" | "local" }> {
  const now = new Date().toISOString();
  const ticketNumber = `TKT-${Math.floor(100000 + Math.random() * 900000)}`;

  const payload = {
    ticket_number: ticketNumber,
    user_id: input.userId || null,
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    phone: (input.phone || "").trim(),
    category: (input.category || "Order & Delivery Issue").trim(),
    order_number: (input.orderNumber || "").trim().toUpperCase(),
    subject: input.subject.trim(),
    message: input.message.trim(),
    status: "Open" as IssueStatus,
    admin_notes: "",
    created_at: now,
    updated_at: now,
  };

  const sb = await supabaseIssueFetch<any[]>("contact_issues", {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify(payload),
  });

  if (sb.ok && Array.isArray(sb.data) && sb.data[0]) {
    return { issue: normalizeIssueRow(sb.data[0]), source: "supabase" };
  }

  const localRecord = normalizeIssueRow({
    id: crypto.randomUUID(),
    ...payload,
  });
  const existing = readLocalIssues();
  writeLocalIssues([localRecord, ...existing]);
  return { issue: localRecord, source: "local" };
}

export async function updateContactIssueRecord(
  id: string,
  updates: { status?: IssueStatus; admin_notes?: string }
): Promise<{ issue: ContactIssueRecord | null; source: "supabase" | "local" }> {
  const patch: Record<string, any> = {
    updated_at: new Date().toISOString(),
  };
  if (updates.status !== undefined) patch.status = updates.status;
  if (updates.admin_notes !== undefined) patch.admin_notes = updates.admin_notes.trim();

  const sb = await supabaseIssueFetch<any[]>(
    `contact_issues?id=eq.${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify(patch),
    }
  );

  if (sb.ok && Array.isArray(sb.data) && sb.data[0]) {
    return { issue: normalizeIssueRow(sb.data[0]), source: "supabase" };
  }

  const local = readLocalIssues();
  const idx = local.findIndex((i) => i.id === id || i.ticket_number === id);
  if (idx === -1) {
    return { issue: null, source: sb.ok ? "supabase" : "local" };
  }

  const updated = normalizeIssueRow({ ...local[idx], ...patch });
  local[idx] = updated;
  writeLocalIssues(local);
  return { issue: updated, source: "local" };
}

export async function deleteContactIssueRecord(id: string): Promise<{
  deleted: boolean;
  source: "supabase" | "local";
}> {
  const sb = await supabaseIssueFetch<any[]>(
    `contact_issues?id=eq.${encodeURIComponent(id)}`,
    {
      method: "DELETE",
      headers: { Prefer: "return=representation" },
    }
  );

  if (sb.ok && Array.isArray(sb.data) && sb.data.length > 0) {
    return { deleted: true, source: "supabase" };
  }

  const local = readLocalIssues();
  const next = local.filter((i) => i.id !== id && i.ticket_number !== id);
  if (next.length !== local.length) {
    writeLocalIssues(next);
    return { deleted: true, source: "local" };
  }

  return { deleted: false, source: sb.ok ? "supabase" : "local" };
}
