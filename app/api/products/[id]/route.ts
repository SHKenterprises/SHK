import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/adminAuth";
import { deleteProductRecord, updateProductRecord } from "@/lib/productStore";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = await req.json();

    const res = await updateProductRecord(id, {
      title: body?.title !== undefined ? String(body.title) : undefined,
      slug: body?.slug !== undefined ? String(body.slug) : undefined,
      category: body?.category !== undefined ? String(body.category) : undefined,
      price: body?.price !== undefined ? Number(body.price) : undefined,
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
      is_active: body?.is_active !== undefined ? Boolean(body.is_active) : undefined,
    });

    if (!res.ok) {
      return NextResponse.json({ error: res.error }, { status: res.status });
    }

    return NextResponse.json({ success: true, product: res.product }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Invalid product update payload." }, { status: 400 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
  }

  const { id } = await context.params;
  const res = await deleteProductRecord(id);
  if (!res.ok) {
    return NextResponse.json({ error: res.error }, { status: res.status });
  }

  return NextResponse.json({ success: true }, { status: 200 });
}
