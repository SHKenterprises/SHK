import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/requestAuth";
import { listUserOrders } from "@/lib/orderStore";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { orders, source } = await listUserOrders({
      userId: user.id,
      email: user.email,
    });
    return NextResponse.json({ orders, source }, { status: 200 });
  } catch {
    return NextResponse.json({ orders: [], source: "local" }, { status: 200 });
  }
}
