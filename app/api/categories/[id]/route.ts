import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/adminAuth";
import { deleteCategoryRecord, updateCategoryRecord } from "@/lib/categoryStore";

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

    const res = await updateCategoryRecord(id, {
      name: body?.name !== undefined ? String(body.name) : undefined,
      slug: body?.slug !== undefined ? String(body.slug) : undefined,
      description: body?.description !== undefined ? String(body.description) : undefined,
      image: body?.image !== undefined ? String(body.image) : undefined,
      display_order:
        body?.display_order !== undefined ? Number(body.display_order) : undefined,
      is_active: body?.is_active !== undefined ? Boolean(body.is_active) : undefined,
    });

    if (!res.ok) {
      return NextResponse.json({ error: res.error }, { status: res.status });
    }

    return NextResponse.json({ success: true, category: res.category }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });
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
  const res = await deleteCategoryRecord(id);
  if (!res.ok) {
    return NextResponse.json({ error: res.error }, { status: res.status });
  }

  return NextResponse.json({ success: true }, { status: 200 });
}
