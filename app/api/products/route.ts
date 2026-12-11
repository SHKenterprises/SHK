import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/adminAuth";
import { createProductRecord, listProducts } from "@/lib/productStore";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const includeInactive = searchParams.get("all") === "1";
  const category = searchParams.get("category") || undefined;

  const { products, source } = await listProducts({
    activeOnly: !includeInactive,
    category,
  });

  return NextResponse.json({ products, source }, { status: 200 });
}

export async function POST(req: Request) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const res = await createProductRecord({
      title: String(body?.title || ""),
      slug: body?.slug !== undefined ? String(body.slug) : undefined,
      category: String(body?.category || ""),
      price: Number(body?.price),
      originalPrice:
        body?.originalPrice !== undefined && body?.originalPrice !== ""
          ? Number(body.originalPrice)
          : undefined,
      image: body?.image !== undefined ? String(body.image) : undefined,
      shortDesc: body?.shortDesc !== undefined ? String(body.shortDesc) : undefined,
      description: body?.description !== undefined ? String(body.description) : undefined,
      stock:
        body?.stock !== undefined && body?.stock !== ""
          ? Number(body.stock)
          : undefined,
      sizes: Array.isArray(body?.sizes) ? body.sizes.map(String) : undefined,
      is_active: body?.is_active !== undefined ? Boolean(body.is_active) : true,
    });

    if (!res.ok) {
      return NextResponse.json({ error: res.error }, { status: res.status });
    }

    return NextResponse.json({ success: true, product: res.product }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid product payload." }, { status: 400 });
  }
}
