"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function ProfileRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/products");
  }, [router]);

  return (
    <div style={{ backgroundColor: "#FFFFFF", minHeight: "100vh", display: "grid", placeItems: "center", color: "#111111" }}>
      Redirecting to Shop...
    </div>
  );
}
