import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/adminAuth";
import { createCategoryRecord, listCategories } from "@/lib/categoryStore";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const includeInactive = searchParams.get("all") === "1";

  const { categories, source } = await listCategories({
    activeOnly: !includeInactive,
  });

  return NextResponse.json({ categories, source }, { status: 200 });
}

export async function POST(req: Request) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const res = await createCategoryRecord({
      name: String(body?.name || ""),
      slug: body?.slug !== undefined ? String(body.slug) : undefined,
      description: body?.description !== undefined ? String(body.description) : undefined,
      image: body?.image !== undefined ? String(body.image) : undefined,
      display_order:
        body?.display_order !== undefined ? Number(body.display_order) : undefined,
      is_active: body?.is_active !== undefined ? Boolean(body.is_active) : true,
    });

    if (!res.ok) {
      return NextResponse.json({ error: res.error }, { status: res.status });
    }

    return NextResponse.json({ success: true, category: res.category }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
