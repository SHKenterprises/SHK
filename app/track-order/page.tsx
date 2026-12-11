"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { TopBar } from "@/components/TopBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { Icon } from "@/components/SvgSprite";

function getTimelineSteps(status: string) {
  const normalized = (status || "Pending").toLowerCase();
  if (normalized === "cancelled") {
    return [
      {
        title: "Order Placed",
        desc: "Order was received by SHK ENTERPRISES",
        completed: true,
      },
      {
        title: "Order Cancelled",
        desc: "This order has been cancelled by store support",
        completed: true,
      },
    ];
  }

  const stageMap: Record<string, number> = {
    pending: 1,
    processing: 2,
    dispatched: 3,
    delivered: 4,
  };
  const activeStage = stageMap[normalized] || 1;

  return [
    {
      title: "Order Placed (Pending)",
      desc: "Order received by SHK Studio",
      completed: activeStage >= 1,
    },
    {
      title: "Processing & Quality Check",
      desc: "Garments steamed, tagged & packed for dispatch",
      completed: activeStage >= 2,
    },
    {
      title: "Dispatched",
      desc: "Handed over to apparel courier partner",
      completed: activeStage >= 3,
    },
    {
      title: "Delivered",
      desc: "Successfully delivered to shipping address",
      completed: activeStage >= 4,
    },
  ];
}

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const queryOrderId = searchParams.get("orderId") || "";

  const [orderInput, setOrderInput] = useState(queryOrderId);
  const [searchedId, setSearchedId] = useState(queryOrderId);
  const [orderData, setOrderData] = useState<any>(null);
  const [loadingOrder, setLoadingOrder] = useState(false);

  useEffect(() => {
    const targetId =
      searchedId ||
      (typeof window !== "undefined" ? localStorage.getItem("shk_latest_order") : "") ||
      "";
    if (!targetId) return;

    setOrderInput(targetId);
    if (!searchedId) setSearchedId(targetId);

    let cancelled = false;
    setLoadingOrder(true);

    fetch(`/api/orders/track?orderId=${encodeURIComponent(targetId)}`, {
      cache: "no-store",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled) return;
        if (data?.order) {
          setOrderData({
            orderId: data.order.order_number,
            date: new Date(data.order.created_at).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            }),
            customer: { fullName: data.order.customer_name },
            shipping: {
              city: data.order.city,
              state: data.order.state,
              deliveryMethod: data.order.delivery_method,
            },
            status: data.order.status || "Pending",
            trackingNumber: data.order.tracking_number,
            total: data.order.total,
            items: data.order.items || [],
          });
          setLoadingOrder(false);
          return;
        }

        try {
          const saved = localStorage.getItem(`shk_order_${targetId}`);
          if (saved) {
            setOrderData(JSON.parse(saved));
          } else {
            setOrderData(null);
          }
        } catch {
          setOrderData(null);
        }
        setLoadingOrder(false);
      })
      .catch(() => {
        if (!cancelled) setLoadingOrder(false);
      });

    return () => {
      cancelled = true;
    };
  }, [searchedId]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (orderInput.trim()) {
      setSearchedId(orderInput.trim().toUpperCase());
    }
  };

  const steps = getTimelineSteps(orderData?.status || "Pending");

  return (
    <main style={{ backgroundColor: "#FFFFFF", minHeight: "100vh", paddingBottom: "84px" }}>
      <section className="fashion-page-hero">
        <div className="container" style={{ maxWidth: "960px" }}>
          <div className="fashion-breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <span className="current">Track Order</span>
          </div>
          <h1 className="fashion-page-title">
            Track Your <span>Order</span>
          </h1>
          <p className="fashion-page-subtitle">
            Enter your SHK order reference ID to check live packing and courier delivery status.
          </p>
        </div>
      </section>

      <section style={{ paddingTop: "36px" }}>
        <div className="container" style={{ maxWidth: "960px" }}>
          <form
            onSubmit={handleSearch}
            style={{
              display: "flex",
              gap: "12px",
              flexWrap: "wrap",
              background: "#F7F4EF",
              padding: "16px",
              borderRadius: "18px",
              border: "1px solid rgba(17,17,17,0.08)",
              marginBottom: "28px",
            }}
          >
            <input
              type="text"
              value={orderInput}
              onChange={(e) => setOrderInput(e.target.value)}
              placeholder="Enter Order ID (e.g. SHK-729415)"
              style={{
                flex: "1 1 240px",
                padding: "12px 16px",
                borderRadius: "999px",
                border: "1px solid rgba(17,17,17,0.16)",
                background: "#FFFFFF",
                color: "#111111",
                fontWeight: 600,
              }}
            />
            <button type="submit" className="btn-champagne">
              Track Order
            </button>
          </form>

          {loadingOrder ? (
            <div style={{ padding: "36px 20px", textAlign: "center", color: "#5c5852" }}>
              Checking order status...
            </div>
          ) : !orderData ? (
            <div
              style={{
                background: "#F7F4EF",
                padding: "36px 24px",
                borderRadius: "20px",
                textAlign: "center",
                border: "1px solid rgba(17,17,17,0.08)",
              }}
            >
              <p style={{ color: "#111111", fontWeight: 700, marginBottom: "8px" }}>
                {searchedId ? `No order found for #${searchedId}` : "Enter your Order ID above to view status"}
              </p>
              <p style={{ color: "#5c5852", fontSize: "0.86rem", marginBottom: "16px" }}>
                Signed-in customers can also view all orders directly from their Account Orders dashboard.
              </p>
              <Link href="/profile?tab=orders" className="btn-luxury-black" style={{ padding: "10px 20px", fontSize: "0.85rem" }}>
                Go to My Orders
              </Link>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(280px, 100%), 1fr))", gap: "24px" }}>
              <div style={{ background: "#F7F4EF", padding: "26px", borderRadius: "20px", border: "1px solid rgba(17,17,17,0.08)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                  <div style={{ fontSize: "0.76rem", fontWeight: 700, color: "#5c5852", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                    Order #{orderData.orderId}
                  </div>
                  <span
                    style={{
                      padding: "4px 10px",
                      borderRadius: "999px",
                      background: "#111111",
                      color: "#E8C99F",
                      fontSize: "0.74rem",
                      fontWeight: 700,
                    }}
                  >
                    {orderData.status || "Pending"}
                  </span>
                </div>

                <h2 style={{ fontSize: "1.35rem", fontWeight: 800, color: "#111111", margin: "6px 0 18px" }}>
                  Shipment Timeline
                </h2>

                {orderData.trackingNumber && (
                  <div
                    style={{
                      background: "#FFFFFF",
                      padding: "10px 12px",
                      borderRadius: "10px",
                      border: "1px solid rgba(17,17,17,0.08)",
                      fontSize: "0.82rem",
                      marginBottom: "16px",
                    }}
                  >
                    Tracking ID: <strong>{orderData.trackingNumber}</strong>
                  </div>
                )}

                <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
                  {steps.map((s, idx) => (
                    <div key={idx} style={{ display: "flex", gap: "14px", alignItems: "flex-start" }}>
                      <div
                        style={{
                          width: "28px",
                          height: "28px",
                          borderRadius: "50%",
                          background: s.completed ? "#111111" : "#FFFFFF",
                          color: s.completed ? "#E8C99F" : "#8c857d",
                          border: s.completed ? "none" : "1px solid rgba(17,17,17,0.2)",
                          display: "grid",
                          placeItems: "center",
                          flexShrink: 0,
                        }}
                      >
                        <Icon name="check" style={{ width: "14px", height: "14px" }} />
                      </div>
                      <div>
                        <strong style={{ display: "block", color: "#111111", fontSize: "0.94rem" }}>{s.title}</strong>
                        <span style={{ display: "block", color: "#5c5852", fontSize: "0.82rem" }}>{s.desc}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ background: "#FFFFFF", padding: "26px", borderRadius: "20px", border: "1px solid rgba(17,17,17,0.1)" }}>
                <h3 style={{ fontSize: "1.15rem", fontWeight: 800, color: "#111111", marginBottom: "14px" }}>
                  Order Summary
                </h3>
                <p style={{ fontSize: "0.9rem", color: "#111111", fontWeight: 700, marginBottom: "4px" }}>
                  {orderData.customer?.fullName}
                </p>
                <p style={{ fontSize: "0.86rem", color: "#5c5852", lineHeight: 1.5, marginBottom: "18px" }}>
                  {[orderData.shipping?.city, orderData.shipping?.state].filter(Boolean).join(", ")}
                  {orderData.date ? ` · Placed ${orderData.date}` : ""}
                </p>

                <h4 style={{ fontSize: "0.9rem", fontWeight: 700, color: "#111111", marginBottom: "10px" }}>
                  Items in Package
                </h4>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {(orderData.items || []).map((it: any, i: number) => {
                    const img = it.image || it.product?.image || "/images/polo-street-editorial.jpeg";
                    const title = it.title || it.product?.title || "SHK Garment";
                    const qty = it.quantity || 1;
                    const price = it.price ?? it.product?.price ?? 0;
                    return (
                      <div key={i} style={{ display: "flex", alignItems: "center", gap: "12px", background: "#F7F4EF", padding: "10px", borderRadius: "12px" }}>
                        <img
                          src={img}
                          alt={title}
                          style={{ width: "48px", height: "48px", borderRadius: "8px", objectFit: "cover", objectPosition: "top center" }}
                        />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: "0.86rem", fontWeight: 700, color: "#111111" }}>{title}</div>
                          <div style={{ fontSize: "0.76rem", color: "#5c5852" }}>Qty: {qty}</div>
                        </div>
                        <strong style={{ fontSize: "0.9rem", color: "#111111" }}>
                          ₹{(price * qty).toLocaleString("en-IN")}
                        </strong>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default function TrackOrderPage() {
  return (
    <>
      <TopBar />
      <Header />
      <Suspense fallback={<div style={{ background: "#FFFFFF", minHeight: "60vh", display: "grid", placeItems: "center" }}>Loading tracker...</div>}>
        <TrackOrderContent />
      </Suspense>
      <Footer />
      <WhatsAppFloat />
    </>
  );
}
