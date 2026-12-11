import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/adminAuth";
import { getAuthenticatedUser } from "@/lib/requestAuth";
import {
  createContactIssueRecord,
  ISSUE_STATUSES,
  listContactIssues,
} from "@/lib/contactIssueStore";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json(
      { error: "Admin authentication required." },
      { status: 401 }
    );
  }

  try {
    const { issues, source } = await listContactIssues();
    return NextResponse.json(
      { issues, statuses: ISSUE_STATUSES, source },
      { status: 200 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to load contact issues." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const authUser = await getAuthenticatedUser();
    const body = await req.json();

    const name = String(body?.name || authUser?.name || "").trim();
    const email = String(body?.email || authUser?.email || "")
      .trim()
      .toLowerCase();
    const phone = String(body?.phone || authUser?.phone || "").trim();
    const category = String(body?.category || "Order & Delivery Issue").trim();
    const orderNumber = String(body?.orderNumber || "").trim();
    const subject = String(body?.subject || "").trim();
    const message = String(body?.message || "").trim();

    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { error: "Please fill in your name, email, subject, and issue details." },
        { status: 400 }
      );
    }

    const { issue, source } = await createContactIssueRecord({
      userId: authUser?.id || null,
      name,
      email,
      phone,
      category,
      orderNumber,
      subject,
      message,
    });

    return NextResponse.json({ issue, source }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to submit your issue." },
      { status: 500 }
    );
  }
}
