import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/adminAuth";
import { getAuthenticatedUser } from "@/lib/requestAuth";
import { listSiteVisits, recordSiteVisit } from "@/lib/visitStore";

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
    const { visits, source } = await listSiteVisits(120);
    const uniqueSet = new Set(visits.map((v) => v.visitor_id));
    const registeredVisits = visits.filter(
      (v) => v.visitor_type === "Registered"
    ).length;
    const guestVisits = visits.length - registeredVisits;

    const pageCounts = new Map<string, number>();
    for (const v of visits) {
      const p = v.path || "/";
      pageCounts.set(p, (pageCounts.get(p) || 0) + 1);
    }

    const topPages = Array.from(pageCounts.entries())
      .map(([path, count]) => ({ path, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    return NextResponse.json(
      {
        visits,
        summary: {
          totalVisits: visits.length,
          uniqueVisitors: uniqueSet.size,
          registeredVisits,
          guestVisits,
          topPages,
        },
        source,
      },
      { status: 200 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to load visitor analytics." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const authUser = await getAuthenticatedUser();
    const body = await req.json().catch(() => ({}));
    const rawPath = String(body?.path || "/").trim() || "/";
    if (rawPath.startsWith("/admin")) {
      return NextResponse.json({ ignored: true }, { status: 200 });
    }

    const visitorId = String(body?.visitorId || "anon").slice(0, 80);
    const device = String(body?.device || "Desktop").slice(0, 32);
    const referrer = String(body?.referrer || "").slice(0, 200);

    const { visit, source } = await recordSiteVisit({
      visitorId,
      userId: authUser?.id || null,
      userName: authUser?.name || "",
      userEmail: authUser?.email || "",
      path: rawPath.slice(0, 180),
      device,
      referrer,
    });

    return NextResponse.json({ visit, source }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to record visit." },
      { status: 500 }
    );
  }
}
