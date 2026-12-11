"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

function getOrCreateVisitorId(): string {
  try {
    const existing = localStorage.getItem("shk_visitor_id");
    if (existing) return existing;
    const generated = `vis-${Date.now().toString(36)}-${Math.random()
      .toString(36)
      .slice(2, 8)}`;
    localStorage.setItem("shk_visitor_id", generated);
    return generated;
  } catch {
    return `vis-${Math.random().toString(36).slice(2, 8)}`;
  }
}

export function VisitTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;

    const visitKey = `shk_visited_${pathname}`;
    try {
      const lastTs = Number(sessionStorage.getItem(visitKey) || "0");
      if (Date.now() - lastTs < 120_000) return;
      sessionStorage.setItem(visitKey, String(Date.now()));
    } catch {}

    const visitorId = getOrCreateVisitorId();
    const device =
      typeof window !== "undefined" && window.innerWidth <= 768
        ? "Mobile"
        : "Desktop";

    fetch("/api/analytics/visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        visitorId,
        path: pathname,
        device,
        referrer: typeof document !== "undefined" ? document.referrer : "",
      }),
      keepalive: true,
    }).catch(() => {});
  }, [pathname]);

  return null;
}
