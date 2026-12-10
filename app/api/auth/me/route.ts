import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/requestAuth";
import { sanitizeUser, updateUserRecord } from "@/lib/authStore";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ authenticated: false, user: null }, { status: 200 });
  }
  return NextResponse.json({ authenticated: true, user }, { status: 200 });
}

export async function PATCH(req: Request) {
  const currentUser = await getAuthenticatedUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const name = body?.name !== undefined ? String(body.name).trim() : undefined;
    if (name !== undefined && name.length < 2) {
      return NextResponse.json(
        { error: "Full name must be at least 2 characters." },
        { status: 400 }
      );
    }

    const updated = await updateUserRecord(currentUser.id, {
      name,
      phone: body?.phone !== undefined ? String(body.phone) : undefined,
      address: body?.address !== undefined ? String(body.address) : undefined,
      city: body?.city !== undefined ? String(body.city) : undefined,
      state: body?.state !== undefined ? String(body.state) : undefined,
      pincode: body?.pincode !== undefined ? String(body.pincode) : undefined,
    });

    if (!updated) {
      return NextResponse.json({ error: "User record not found." }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      user: sanitizeUser(updated),
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to update user profile." },
      { status: 500 }
    );
  }
}
