import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/adminAuth";
import { getAuthenticatedUser } from "@/lib/requestAuth";
import {
  createOrderRecord,
  listOrders,
  ORDER_STATUSES,
} from "@/lib/orderStore";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json(
      { error: "Admin authentication required." },
      { status: 401 }
    );
  }

  try {
    const statusFilter = req.nextUrl.searchParams.get("status")?.trim() || "";
    const { orders, source } = await listOrders();

    const filtered =
      statusFilter && statusFilter.toLowerCase() !== "all"
        ? orders.filter(
            (o) => o.status.toLowerCase() === statusFilter.toLowerCase()
          )
        : orders;

    return NextResponse.json(
      { orders: filtered, totalCount: orders.length, statuses: ORDER_STATUSES, source },
      { status: 200 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to load orders." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const authUser = await getAuthenticatedUser();
    const body = await req.json();

    const customerName = String(
      body?.customerName || authUser?.name || ""
    ).trim();
    const customerEmail = String(
      body?.customerEmail || authUser?.email || ""
    )
      .trim()
      .toLowerCase();
    const customerPhone = String(
      body?.customerPhone || authUser?.phone || ""
    ).trim();
    const address = String(body?.address || authUser?.address || "").trim();
    const city = String(body?.city || authUser?.city || "").trim();
    const state = String(body?.state || authUser?.state || "").trim();
    const pincode = String(body?.pincode || authUser?.pincode || "").trim();
    const items = Array.isArray(body?.items) ? body.items : [];

    if (!customerName || !customerPhone || !address || !city || !state || !pincode) {
      return NextResponse.json(
        { error: "Please complete all required shipping details." },
        { status: 400 }
      );
    }

    if (items.length === 0) {
      return NextResponse.json(
        { error: "Your bag is empty." },
        { status: 400 }
      );
    }

    const subtotal = Math.max(0, Number(body?.subtotal || 0));
    const discount = Math.max(0, Number(body?.discount || 0));
    const shippingFee = Math.max(0, Number(body?.shippingFee || 0));
    const computedTotal = Math.max(0, subtotal - discount + shippingFee);
    const total =
      body?.total !== undefined ? Math.max(0, Number(body.total)) : computedTotal;

    const { order, source } = await createOrderRecord({
      orderNumber: body?.orderNumber ? String(body.orderNumber) : undefined,
      userId: authUser?.id || (body?.userId ? String(body.userId) : null),
      customerName,
      customerEmail: customerEmail || "guest@shkenterprises.in",
      customerPhone,
      address,
      city,
      state,
      pincode,
      deliveryMethod:
        body?.deliveryMethod === "express" ? "express" : "standard",
      paymentMethod:
        body?.paymentMethod === "cod"
          ? "cod"
          : body?.paymentMethod === "card"
          ? "card"
          : "upi",
      subtotal,
      discount,
      shippingFee,
      total,
      items,
      notes: body?.notes ? String(body.notes) : null,
    });

    return NextResponse.json({ order, source }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to place order." },
      { status: 500 }
    );
  }
}
