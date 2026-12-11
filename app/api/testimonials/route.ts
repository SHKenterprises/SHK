import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/adminAuth";
import {
  createTestimonialRecord,
  listTestimonials,
} from "@/lib/testimonialStore";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const all = req.nextUrl.searchParams.get("all") === "1";
    const { testimonials, source } = await listTestimonials({
      activeOnly: !all,
    });
    return NextResponse.json({ testimonials, source }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to load testimonials." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json(
      { error: "Admin authentication required." },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const name = String(body?.name || "").trim();
    const quote = String(body?.quote || "").trim();
    if (!name || !quote) {
      return NextResponse.json(
        { error: "Client name and review quote are required." },
        { status: 400 }
      );
    }

    const { testimonial, source } = await createTestimonialRecord({
      name,
      role: body?.role ? String(body.role) : "Verified Buyer",
      location: body?.location ? String(body.location) : "",
      badge: body?.badge ? String(body.badge) : "SHK Collection",
      quote,
      stars: body?.stars !== undefined ? Number(body.stars) : 5,
      display_order:
        body?.display_order !== undefined
          ? Number(body.display_order)
          : undefined,
      is_active: body?.is_active !== undefined ? Boolean(body.is_active) : true,
    });

    return NextResponse.json({ testimonial, source }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to create testimonial." },
      { status: 500 }
    );
  }
}
