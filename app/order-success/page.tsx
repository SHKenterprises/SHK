"use client";

import React, { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { TopBar } from "@/components/TopBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { Icon } from "@/components/SvgSprite";

function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId") || "SHK-729415";

  const [order, setOrder] = useState<any>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(`shk_order_${orderId}`);
      if (saved) {
        setOrder(JSON.parse(saved));
      }
    } catch {}
  }, [orderId]);

  const customerName = order?.customer?.fullName || "Valued Customer";
  const total = order?.payment?.total || 1299;

  return (
    <main style={{ backgroundColor: "#FFFFFF", minHeight: "85vh", padding: "56px 0 84px" }}>
      <div className="container" style={{ maxWidth: "760px" }}>
        <div
          style={{
            backgroundColor: "#F7F4EF",
            padding: "42px 28px",
            borderRadius: "24px",
            border: "1px solid rgba(17,17,17,0.08)",
            textAlign: "center",
          }}
        >
          <div
            style={{
              width: "72px",
              height: "72px",
              borderRadius: "50%",
              backgroundColor: "#111111",
              color: "#E8C99F",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 18px auto",
            }}
          >
            <Icon name="check" style={{ width: "32px", height: "32px" }} />
          </div>

          <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "#059669", textTransform: "uppercase", letterSpacing: "0.1em" }}>
            Order Confirmed
          </span>

          <h1 style={{ fontSize: "clamp(1.75rem, 3vw, 2.3rem)", fontWeight: 800, color: "#111111", margin: "8px 0 10px" }}>
            Thank You, {customerName}!
          </h1>

          <p style={{ color: "#5c5852", fontSize: "0.95rem", maxWidth: "500px", margin: "0 auto 22px" }}>
            Your SHK ENTERPRISES order is confirmed and being prepared for dispatch within 24 hours.
          </p>

          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "12px",
              background: "#FFFFFF",
              padding: "10px 20px",
              borderRadius: "999px",
              border: "1px solid rgba(17,17,17,0.1)",
              fontSize: "0.92rem",
              fontWeight: 700,
              marginBottom: "28px",
            }}
          >
            <span>Order ID:</span>
            <strong style={{ color: "#111111" }}>{orderId}</strong>
            <span>&bull;</span>
            <span>₹{Number(total).toLocaleString("en-IN")}</span>
          </div>

          <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
            <Link href={`/track-order?orderId=${orderId}`} className="btn-champagne">
              Track Order
            </Link>
            <Link href="/products" className="btn-luxury-black">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function OrderSuccessPage() {
  return (
    <>
      <TopBar />
      <Header />
      <Suspense fallback={<div style={{ background: "#FFFFFF", minHeight: "60vh", display: "grid", placeItems: "center" }}>Loading confirmation...</div>}>
        <OrderSuccessContent />
      </Suspense>
      <Footer />
      <WhatsAppFloat />
    </>
  );
}
