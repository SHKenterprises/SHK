export interface ProfileRecord {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  created_at: string;
  updated_at: string;
}

export interface UpsertProfileInput {
  user_id: string;
  full_name: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
}

export interface UpdateProfileInput {
  full_name?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
}

export interface ProfileStoreResult<T> {
  ok: boolean;
  data: T | null;
  error: string | null;
}

function getSupabaseConfig(): { url: string; serviceKey: string } {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/+$/, "");
  const serviceKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_Secret_key ||
    process.env.SUPABASE_SECRET_KEY ||
    "";

  if (!url.startsWith("https://") || serviceKey.length < 20) {
    throw new Error(
      "Missing Supabase server credentials (NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY)."
    );
  }

  return { url, serviceKey };
}

async function profileFetch<T>(
  path: string,
  init: RequestInit = {}
): Promise<ProfileStoreResult<T>> {
  try {
    const { url, serviceKey } = getSupabaseConfig();
    const res = await fetch(`${url}/rest/v1/${path}`, {
      ...init,
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        "Content-Type": "application/json",
        ...(init.headers || {}),
      },
      cache: "no-store",
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      return {
        ok: false,
        data: null,
        error: text || `Supabase profile request failed (${res.status})`,
      };
    }

    if (res.status === 204) {
      return { ok: true, data: null, error: null };
    }

    const data = (await res.json()) as T;
    return { ok: true, data, error: null };
  } catch (err: unknown) {
    return {
      ok: false,
      data: null,
      error: err instanceof Error ? err.message : "Unknown profile store error",
    };
  }
}

export async function getProfileByUserId(
  userId: string
): Promise<ProfileStoreResult<ProfileRecord>> {
  const res = await profileFetch<ProfileRecord[]>(
    `profiles?user_id=eq.${encodeURIComponent(userId)}&limit=1`
  );
  if (!res.ok) {
    return { ok: false, data: null, error: res.error };
  }
  return { ok: true, data: res.data?.[0] || null, error: null };
}

export async function getProfileByEmail(
  email: string
): Promise<ProfileStoreResult<ProfileRecord>> {
  const normalized = email.trim().toLowerCase();
  const res = await profileFetch<ProfileRecord[]>(
    `profiles?email=eq.${encodeURIComponent(normalized)}&limit=1`
  );
  if (!res.ok) {
    return { ok: false, data: null, error: res.error };
  }
  return { ok: true, data: res.data?.[0] || null, error: null };
}

export async function upsertProfile(
  input: UpsertProfileInput
): Promise<ProfileStoreResult<ProfileRecord>> {
  const payload = {
    user_id: input.user_id,
    full_name: input.full_name.trim(),
    email: input.email.trim().toLowerCase(),
    phone: (input.phone || "").trim(),
    address: (input.address || "").trim(),
    city: (input.city || "").trim(),
    state: (input.state || "").trim(),
    pincode: (input.pincode || "").trim(),
    updated_at: new Date().toISOString(),
  };

  const res = await profileFetch<ProfileRecord[]>(
    "profiles?on_conflict=user_id",
    {
      method: "POST",
      headers: {
        Prefer: "resolution=merge-duplicates,return=representation",
      },
      body: JSON.stringify(payload),
    }
  );

  if (!res.ok) {
    return { ok: false, data: null, error: res.error };
  }
  return { ok: true, data: res.data?.[0] || null, error: null };
}

export async function updateProfileByUserId(
  userId: string,
  updates: UpdateProfileInput
): Promise<ProfileStoreResult<ProfileRecord>> {
  const patch: Record<string, string> = {
    updated_at: new Date().toISOString(),
  };

  if (updates.full_name !== undefined) patch.full_name = updates.full_name.trim();
  if (updates.phone !== undefined) patch.phone = updates.phone.trim();
  if (updates.address !== undefined) patch.address = updates.address.trim();
  if (updates.city !== undefined) patch.city = updates.city.trim();
  if (updates.state !== undefined) patch.state = updates.state.trim();
  if (updates.pincode !== undefined) patch.pincode = updates.pincode.trim();

  const res = await profileFetch<ProfileRecord[]>(
    `profiles?user_id=eq.${encodeURIComponent(userId)}`,
    {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify(patch),
    }
  );

  if (!res.ok) {
    return { ok: false, data: null, error: res.error };
  }
  return { ok: true, data: res.data?.[0] || null, error: null };
}

export async function deleteProfileByUserId(
  userId: string
): Promise<ProfileStoreResult<null>> {
  const res = await profileFetch<null>(
    `profiles?user_id=eq.${encodeURIComponent(userId)}`,
    {
      method: "DELETE",
    }
  );
  return { ok: res.ok, data: null, error: res.error };
}
