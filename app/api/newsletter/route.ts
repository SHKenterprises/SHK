import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/adminAuth";
import { listSubscribers, subscribeEmailRecord } from "@/lib/newsletterStore";

export const dynamic = "force-dynamic";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json(
      { error: "Admin authentication required." },
      { status: 401 }
    );
  }

  try {
    const { subscribers, source } = await listSubscribers();
    return NextResponse.json({ subscribers, source }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to load newsletter subscribers." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body?.email || "").trim().toLowerCase();

    if (!email || !EMAIL_RE.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const result = await subscribeEmailRecord(email);
    return NextResponse.json(
      {
        subscriber: result.subscriber,
        alreadySubscribed: result.alreadySubscribed,
        message: result.alreadySubscribed
          ? "You are already subscribed to SHK updates."
          : "Thank you for subscribing to SHK ENTERPRISES!",
        source: result.source,
      },
      { status: result.alreadySubscribed ? 200 : 201 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Could not subscribe right now." },
      { status: 500 }
    );
  }
}
