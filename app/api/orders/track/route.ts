import { NextRequest, NextResponse } from "next/server";
import { getOrderByNumberRecord } from "@/lib/orderStore";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const orderId = req.nextUrl.searchParams.get("orderId")?.trim() || "";
  if (!orderId) {
    return NextResponse.json({ error: "orderId is required." }, { status: 400 });
  }

  const { order } = await getOrderByNumberRecord(orderId);
  if (!order) {
    return NextResponse.json({ order: null }, { status: 404 });
  }

  return NextResponse.json(
    {
      order: {
        order_number: order.order_number,
        customer_name: order.customer_name,
        city: order.city,
        state: order.state,
        delivery_method: order.delivery_method,
        payment_method: order.payment_method,
        total: order.total,
        status: order.status,
        tracking_number: order.tracking_number,
        items: order.items,
        created_at: order.created_at,
        updated_at: order.updated_at,
      },
    },
    { status: 200 }
  );
}
