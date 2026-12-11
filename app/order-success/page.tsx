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

    fetch(`/api/orders/track?orderId=${encodeURIComponent(orderId)}`, {
      cache: "no-store",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.order) {
          setOrder((prev: any) => ({
            ...(prev || {}),
            orderId: data.order.order_number,
            status: data.order.status,
            customer: {
              ...(prev?.customer || {}),
              fullName: data.order.customer_name || prev?.customer?.fullName,
            },
            payment: {
              ...(prev?.payment || {}),
              total: data.order.total ?? prev?.payment?.total,
            },
          }));
        }
      })
      .catch(() => {});
  }, [orderId]);

  const customerName = order?.customer?.fullName || "Valued Customer";
  const total = order?.payment?.total ?? 1299;
  const status = order?.status || "Pending";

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
            Your SHK ENTERPRISES order is confirmed. You can track live status updates anytime in your account Orders dashboard.
          </p>

          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: "10px",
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
            <span>&bull;</span>
            <span
              style={{
                padding: "3px 10px",
                borderRadius: "999px",
                background: "#111111",
                color: "#E8C99F",
                fontSize: "0.76rem",
              }}
            >
              {status}
            </span>
          </div>

          <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="/profile?tab=orders" className="btn-champagne">
              View My Orders
            </Link>
            <Link href={`/track-order?orderId=${encodeURIComponent(orderId)}`} className="btn-luxury-black">
              Track Order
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
