import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/adminAuth";
import {
  deleteContactIssueRecord,
  isValidIssueStatus,
  ISSUE_STATUSES,
  updateContactIssueRecord,
} from "@/lib/contactIssueStore";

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
    const rawStatus = body?.status !== undefined ? String(body.status).trim() : undefined;

    if (rawStatus !== undefined && !isValidIssueStatus(rawStatus)) {
      return NextResponse.json(
        { error: `Invalid status. Allowed: ${ISSUE_STATUSES.join(", ")}` },
        { status: 400 }
      );
    }

    const result = await updateContactIssueRecord(id, {
      status: rawStatus as any,
      admin_notes:
        body?.admin_notes !== undefined ? String(body.admin_notes) : undefined,
    });

    if (!result.issue) {
      return NextResponse.json({ error: "Issue not found." }, { status: 404 });
    }

    return NextResponse.json(
      { issue: result.issue, source: result.source },
      { status: 200 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to update issue." },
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
    const result = await deleteContactIssueRecord(id);
    if (!result.deleted) {
      return NextResponse.json({ error: "Issue not found." }, { status: 404 });
    }
    return NextResponse.json(
      { deleted: true, source: result.source },
      { status: 200 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to delete issue." },
      { status: 500 }
    );
  }
}
