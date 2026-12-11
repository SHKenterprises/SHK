import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/adminAuth";
import { deleteSubscriberRecord } from "@/lib/newsletterStore";

export const dynamic = "force-dynamic";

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
    const result = await deleteSubscriberRecord(decodeURIComponent(id));
    if (!result.deleted) {
      return NextResponse.json(
        { error: "Subscriber not found." },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { deleted: true, source: result.source },
      { status: 200 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to delete subscriber." },
      { status: 500 }
    );
  }
}
