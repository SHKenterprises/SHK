import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/requestAuth";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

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
    return NextResponse.json({ orders: [] }, { status: 200 });
  }

  try {
    const emailFilter = encodeURIComponent(user.email.toLowerCase());
    const idFilter = encodeURIComponent(user.id);
    const res = await fetch(
      `${url}/rest/v1/orders?or=(user_id.eq.${idFilter},customer_email.eq.${emailFilter})&order=created_at.desc`,
      {
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
      }
    );

    if (!res.ok) {
      return NextResponse.json({ orders: [] }, { status: 200 });
    }

    const data = await res.json();
    return NextResponse.json(
      { orders: Array.isArray(data) ? data : [] },
      { status: 200 }
    );
  } catch {
    return NextResponse.json({ orders: [] }, { status: 200 });
  }
}
