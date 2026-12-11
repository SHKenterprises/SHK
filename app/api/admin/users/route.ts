import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/adminAuth";
import { listAllUsers } from "@/lib/authStore";
import { listOrders } from "@/lib/orderStore";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json(
      { error: "Admin authentication required." },
      { status: 401 }
    );
  }

  try {
    const [{ users, source }, { orders }] = await Promise.all([
      listAllUsers(),
      listOrders(),
    ]);

    const enriched = users.map((u) => {
      const userEmail = u.email.toLowerCase();
      const matchedOrders = orders.filter(
        (ord) =>
          (ord.user_id && ord.user_id === u.id) ||
          ord.customer_email.toLowerCase() === userEmail
      );
      const totalSpend = matchedOrders.reduce(
        (sum, ord) =>
          ord.status.toLowerCase() === "cancelled"
            ? sum
            : sum + Number(ord.total || 0),
        0
      );
      return {
        ...u,
        ordersCount: matchedOrders.length,
        totalSpend,
        lastOrderAt: matchedOrders[0]?.created_at || null,
      };
    });

    return NextResponse.json({ users: enriched, source }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to load users." },
      { status: 500 }
    );
  }
}
