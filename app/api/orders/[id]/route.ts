import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/adminAuth";
import {
  deleteOrderRecord,
  isValidOrderStatus,
  ORDER_STATUSES,
  updateOrderStatusRecord,
} from "@/lib/orderStore";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json(
      { error: "Admin authentication required." },
      { status: 401 }
    );
  }

  try {
    const { id } = await context.params;
    const body = await req.json();
    const rawStatus = String(body?.status || "").trim();

    if (!isValidOrderStatus(rawStatus)) {
      return NextResponse.json(
        {
          error: `Invalid order status. Allowed values: ${ORDER_STATUSES.join(", ")}`,
        },
        { status: 400 }
      );
    }

    const result = await updateOrderStatusRecord(id, {
      status: rawStatus,
      tracking_number:
        body?.tracking_number !== undefined
          ? body.tracking_number
            ? String(body.tracking_number)
            : null
          : undefined,
      notes:
        body?.notes !== undefined
          ? body.notes
            ? String(body.notes)
            : null
          : undefined,
    });

    if (!result.order) {
      return NextResponse.json(
        { error: result.error || "Order not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { order: result.order, source: result.source },
      { status: 200 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to update order status." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json(
      { error: "Admin authentication required." },
      { status: 401 }
    );
  }

  try {
    const { id } = await context.params;
    const result = await deleteOrderRecord(id);
    if (!result.deleted) {
      return NextResponse.json(
        { error: result.error || "Order not found." },
        { status: 404 }
      );
    }
    return NextResponse.json({ deleted: true, source: result.source }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to delete order." },
      { status: 500 }
    );
  }
}
