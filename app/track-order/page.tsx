"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { TopBar } from "@/components/TopBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { Icon } from "@/components/SvgSprite";
import { getOrderByNumber } from "@/lib/supabaseService";

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const queryOrderId = searchParams.get("orderId") || "";

  const [orderInput, setOrderInput] = useState(queryOrderId);
  const [searchedId, setSearchedId] = useState(queryOrderId);
  const [orderData, setOrderData] = useState<any>(null);

  useEffect(() => {
    const targetId = searchedId || localStorage.getItem("shk_latest_order") || "SHK-729415";
    setOrderInput(targetId);
    setSearchedId(targetId);

    try {
      const saved = localStorage.getItem(`shk_order_${targetId}`);
      if (saved) {
        setOrderData(JSON.parse(saved));
      } else {
        getOrderByNumber(targetId).then((dbOrder) => {
          if (dbOrder) {
            setOrderData({
              orderId: dbOrder.order_number,
              date: new Date(dbOrder.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
              customer: {
                fullName: dbOrder.customer_name,
                phone: dbOrder.customer_phone,
              },
              shipping: {
                address: dbOrder.address,
                city: dbOrder.city,
                state: dbOrder.state,
                pinCode: dbOrder.pincode,
                deliveryMethod: dbOrder.delivery_method,
              },
              status: dbOrder.status,
              trackingNumber: dbOrder.tracking_number,
              items: dbOrder.items || [],
            });
          } else {
            setOrderData({
              orderId: targetId,
              date: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
              customer: {
                fullName: "Rohan Mehta",
                phone: "+91 98765 43210",
              },
              shipping: {
                address: "42 Linking Road, Bandra West",
                city: "Mumbai",
                state: "Maharashtra",
                pinCode: "400050",
                deliveryMethod: "express",
              },
              items: [
                {
                  product: {
                    title: "Hackett London White Oxford Shirt",
                    price: 1499,
                    image: "/images/hackett-white-shirt.jpeg",
                  },
                  quantity: 1,
                },
              ],
            });
          }
        });
      }
    } catch {}
  }, [searchedId]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (orderInput.trim()) {
      setSearchedId(orderInput.trim().toUpperCase());
    }
  };

  const steps = [
    {
      title: "Order Confirmed",
      desc: "Order received by SHK Studio",
      time: "Day 1, 10:15 AM",
      completed: true,
    },
    {
      title: "Quality Check & Packed",
      desc: "Garments steamed, tagged & sealed in luxury wrap",
      time: "Day 1, 02:30 PM",
      completed: true,
    },
    {
      title: "In Transit",
      desc: "Dispatched via Express Apparel Courier",
      time: "Day 2, 08:40 AM",
      completed: true,
    },
    {
      title: "Out for Delivery",
      desc: "Arriving at your doorstep soon",
      time: "Estimated Today",
      completed: false,
    },
  ];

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

          {orderData && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(280px, 100%), 1fr))", gap: "24px" }}>
              <div style={{ background: "#F7F4EF", padding: "26px", borderRadius: "20px", border: "1px solid rgba(17,17,17,0.08)" }}>
                <div style={{ fontSize: "0.76rem", fontWeight: 700, color: "#5c5852", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                  Order #{orderData.orderId}
                </div>
                <h2 style={{ fontSize: "1.35rem", fontWeight: 800, color: "#111111", margin: "6px 0 20px" }}>
                  Shipment Timeline
                </h2>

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
                        <span style={{ display: "block", color: "#8c857d", fontSize: "0.75rem", marginTop: "2px" }}>{s.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ background: "#FFFFFF", padding: "26px", borderRadius: "20px", border: "1px solid rgba(17,17,17,0.1)" }}>
                <h3 style={{ fontSize: "1.15rem", fontWeight: 800, color: "#111111", marginBottom: "14px" }}>
                  Delivery Details
                </h3>
                <p style={{ fontSize: "0.9rem", color: "#111111", fontWeight: 700, marginBottom: "4px" }}>
                  {orderData.customer?.fullName}
                </p>
                <p style={{ fontSize: "0.86rem", color: "#5c5852", lineHeight: 1.5, marginBottom: "18px" }}>
                  {orderData.shipping?.address}, {orderData.shipping?.city}, {orderData.shipping?.state} {orderData.shipping?.pinCode}
                </p>

                <h4 style={{ fontSize: "0.9rem", fontWeight: 700, color: "#111111", marginBottom: "10px" }}>
                  Items in Package
                </h4>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {(orderData.items || []).map((it: any, i: number) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: "12px", background: "#F7F4EF", padding: "10px", borderRadius: "12px" }}>
                      <img
                        src={it.product?.image || "/images/hackett-white-shirt.jpeg"}
                        alt={it.product?.title || "Item"}
                        style={{ width: "48px", height: "48px", borderRadius: "8px", objectFit: "cover" }}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: "0.86rem", fontWeight: 700, color: "#111111" }}>{it.product?.title}</div>
                        <div style={{ fontSize: "0.76rem", color: "#5c5852" }}>Qty: {it.quantity}</div>
                      </div>
                      <strong style={{ fontSize: "0.9rem", color: "#111111" }}>
                        ₹{((it.product?.price || 0) * (it.quantity || 1)).toLocaleString("en-IN")}
                      </strong>
                    </div>
                  ))}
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
