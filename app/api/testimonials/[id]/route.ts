import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/adminAuth";
import {
  deleteTestimonialRecord,
  updateTestimonialRecord,
} from "@/lib/testimonialStore";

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
    const result = await updateTestimonialRecord(id, {
      name: body?.name !== undefined ? String(body.name) : undefined,
      role: body?.role !== undefined ? String(body.role) : undefined,
      location: body?.location !== undefined ? String(body.location) : undefined,
      badge: body?.badge !== undefined ? String(body.badge) : undefined,
      quote: body?.quote !== undefined ? String(body.quote) : undefined,
      stars: body?.stars !== undefined ? Number(body.stars) : undefined,
      display_order:
        body?.display_order !== undefined
          ? Number(body.display_order)
          : undefined,
      is_active:
        body?.is_active !== undefined ? Boolean(body.is_active) : undefined,
    });

    if (!result.testimonial) {
      return NextResponse.json(
        { error: "Testimonial not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { testimonial: result.testimonial, source: result.source },
      { status: 200 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to update testimonial." },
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
    const result = await deleteTestimonialRecord(id);
    if (!result.deleted) {
      return NextResponse.json(
        { error: "Testimonial not found." },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { deleted: true, source: result.source },
      { status: 200 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to delete testimonial." },
      { status: 500 }
    );
  }
}
