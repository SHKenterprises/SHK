import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/adminAuth";
import {
  deleteHeroSlideRecord,
  listHeroSlides,
  upsertHeroSlideRecord,
} from "@/lib/heroSlideStore";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(req: NextRequest) {
  try {
    const all = req.nextUrl.searchParams.get("all") === "1";
    const { slides, source } = await listHeroSlides({ activeOnly: !all });
    return NextResponse.json(
      { slides, source },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
        },
      }
    );
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to load hero slides." },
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
    const title = String(body?.title || "").trim();
    if (!title) {
      return NextResponse.json(
        { error: "Slide title is required." },
        { status: 400 }
      );
    }

    const result = await upsertHeroSlideRecord({
      id: body?.id ? String(body.id) : undefined,
      badge: body?.badge ? String(body.badge) : "SHK ENTERPRISES",
      title,
      subtitle: body?.subtitle ? String(body.subtitle) : "",
      ctaText: body?.ctaText ? String(body.ctaText) : "Shop Now",
      ctaLink: body?.ctaLink ? String(body.ctaLink) : "/products",
      image:
        body?.image !== undefined && body?.image !== null
          ? String(body.image)
          : "/images/hero-image.png",
      status: body?.status === "Draft" ? "Draft" : "Active",
      order: body?.order !== undefined ? Number(body.order) : undefined,
    });

    return NextResponse.json(
      {
        success: true,
        slide: result.slide,
        slides: result.slides,
        source: result.source,
      },
      { status: 200 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to save hero slide." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json(
      { error: "Admin authentication required." },
      { status: 401 }
    );
  }

  try {
    let id = req.nextUrl.searchParams.get("id")?.trim() || "";
    if (!id) {
      const body = await req.json().catch(() => ({}));
      id = String(body?.id || "").trim();
    }

    if (!id) {
      return NextResponse.json(
        { error: "Slide ID is required." },
        { status: 400 }
      );
    }

    const result = await deleteHeroSlideRecord(id);
    return NextResponse.json(
      { success: result.deleted, slides: result.slides, source: result.source },
      { status: 200 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to delete hero slide." },
      { status: 500 }
    );
  }
}
