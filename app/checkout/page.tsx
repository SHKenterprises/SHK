"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { TopBar } from "@/components/TopBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { Icon } from "@/components/SvgSprite";

export default function CheckoutPage() {
  const router = useRouter();
  const { user } = useAuth();
  const {
    items,
    subtotal,
    discountAmount,
    appliedCoupon,
    shippingFee,
    clearCart,
  } = useCart();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("Maharashtra");
  const [pinCode, setPinCode] = useState("");
  const [deliveryMethod, setDeliveryMethod] = useState<"standard" | "express">("standard");
  const [paymentMethod, setPaymentMethod] = useState<"upi" | "cod">("upi");
  const [submitting, setSubmitting] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setFullName((prev) => prev || user.name || "");
    setPhone((prev) => prev || user.phone || "");
    setEmail((prev) => prev || user.email || "");
    setAddress((prev) => prev || user.address || "");
    setCity((prev) => prev || user.city || "");
    if (user.state) setState(user.state);
    setPinCode((prev) => prev || user.pincode || "");
  }, [user]);

  const expressFee = deliveryMethod === "express" ? 149 : 0;
  const baseShipping = subtotal >= 999 ? 0 : shippingFee;
  const finalShippingFee = baseShipping + expressFee;
  const finalTotal = Math.max(0, subtotal - discountAmount + finalShippingFee);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    setOrderError(null);
    setSubmitting(true);
    const orderId = "SHK-" + Math.floor(100000 + Math.random() * 900000);
    const normalizedItems = items.map((it) => ({
      productId: it.product.id,
      slug: it.product.slug,
      title: it.product.title,
      image: it.product.image,
      price: it.product.price,
      quantity: it.quantity,
      category: it.product.category,
    }));

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderNumber: orderId,
          userId: user?.id || null,
          customerName: fullName,
          customerEmail: email || user?.email || "guest@shkenterprises.in",
          customerPhone: phone,
          address,
          city,
          state,
          pincode: pinCode,
          deliveryMethod,
          paymentMethod,
          subtotal,
          discount: discountAmount,
          shippingFee: finalShippingFee,
          total: finalTotal,
          items: normalizedItems,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setOrderError(data?.error || "Could not place your order. Please try again.");
        setSubmitting(false);
        return;
      }

      const confirmedId = data?.order?.order_number || orderId;
      const orderData = {
        orderId: confirmedId,
        date: data?.order?.created_at || new Date().toISOString(),
        status: data?.order?.status || "Pending",
        customer: { fullName, phone, email: email || user?.email || "" },
        shipping: {
          address,
          city,
          state,
          pinCode,
          deliveryMethod,
          shippingFee: finalShippingFee,
        },
        payment: {
          method: paymentMethod,
          subtotal,
          discountAmount,
          couponCode: appliedCoupon?.code,
          total: finalTotal,
        },
        items,
      };

      try {
        localStorage.setItem(`shk_order_${confirmedId}`, JSON.stringify(orderData));
        localStorage.setItem("shk_latest_order", confirmedId);
      } catch {}

      clearCart();
      router.push(`/order-success?orderId=${encodeURIComponent(confirmedId)}`);
    } catch {
      setOrderError("Network error while placing your order. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <>
      <TopBar />
      <Header />

      <main style={{ backgroundColor: "#FFFFFF", minHeight: "100vh", paddingBottom: "84px" }}>
        <section className="fashion-page-hero">
          <div className="container">
            <div className="fashion-breadcrumb">
              <Link href="/">Home</Link>
              <span>/</span>
              <Link href="/cart">Shopping Bag</Link>
              <span>/</span>
              <span className="current">Checkout</span>
            </div>
            <h1 className="fashion-page-title">
              Express <span>Checkout</span>
            </h1>
            <p className="fashion-page-subtitle">
              Complete your shipping details to place your SHK ENTERPRISES order.
            </p>
          </div>
        </section>

        <section style={{ paddingTop: "36px" }}>
          <div className="container">
            {items.length === 0 ? (
              <div
                style={{
                  background: "#F7F4EF",
                  borderRadius: "24px",
                  padding: "56px 24px",
                  textAlign: "center",
                  maxWidth: "560px",
                  margin: "0 auto",
                }}
              >
                <h2 style={{ fontSize: "1.45rem", fontWeight: 800, color: "#111111", marginBottom: "8px" }}>
                  Your Bag is Empty
                </h2>
                <p style={{ color: "#5c5852", marginBottom: "22px" }}>
                  Add garments to your shopping bag before checking out.
                </p>
                <Link href="/products" className="btn-champagne">
                  Shop All Styles
                </Link>
              </div>
            ) : (
              <form onSubmit={handlePlaceOrder} className="cart-grid-layout" style={{ alignItems: "start" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                  <div style={{ background: "#F7F4EF", padding: "26px", borderRadius: "20px", border: "1px solid rgba(17,17,17,0.08)" }}>
                    <h2 style={{ fontSize: "1.2rem", fontWeight: 800, color: "#111111", marginBottom: "18px" }}>
                      Shipping Address
                    </h2>

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "14px" }}>
                      <div>
                        <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, marginBottom: "6px" }}>Full Name *</label>
                        <input required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Rohan Mehta" style={{ width: "100%", padding: "11px 14px", borderRadius: "10px", border: "1px solid rgba(17,17,17,0.16)", background: "#FFFFFF" }} />
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, marginBottom: "6px" }}>Phone Number *</label>
                        <input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98765 43210" style={{ width: "100%", padding: "11px 14px", borderRadius: "10px", border: "1px solid rgba(17,17,17,0.16)", background: "#FFFFFF" }} />
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, marginBottom: "6px" }}>Email</label>
                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" style={{ width: "100%", padding: "11px 14px", borderRadius: "10px", border: "1px solid rgba(17,17,17,0.16)", background: "#FFFFFF" }} />
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, marginBottom: "6px" }}>PIN Code *</label>
                        <input required value={pinCode} onChange={(e) => setPinCode(e.target.value)} placeholder="400050" style={{ width: "100%", padding: "11px 14px", borderRadius: "10px", border: "1px solid rgba(17,17,17,0.16)", background: "#FFFFFF" }} />
                      </div>
                    </div>

                    <div style={{ marginTop: "14px" }}>
                      <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, marginBottom: "6px" }}>Street Address *</label>
                      <input required value={address} onChange={(e) => setAddress(e.target.value)} placeholder="House / Flat No., Building, Street" style={{ width: "100%", padding: "11px 14px", borderRadius: "10px", border: "1px solid rgba(17,17,17,0.16)", background: "#FFFFFF" }} />
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px", marginTop: "14px" }}>
                      <div>
                        <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, marginBottom: "6px" }}>City *</label>
                        <input required value={city} onChange={(e) => setCity(e.target.value)} placeholder="Mumbai" style={{ width: "100%", padding: "11px 14px", borderRadius: "10px", border: "1px solid rgba(17,17,17,0.16)", background: "#FFFFFF" }} />
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, marginBottom: "6px" }}>State *</label>
                        <input required value={state} onChange={(e) => setState(e.target.value)} placeholder="Maharashtra" style={{ width: "100%", padding: "11px 14px", borderRadius: "10px", border: "1px solid rgba(17,17,17,0.16)", background: "#FFFFFF" }} />
                      </div>
                    </div>
                  </div>

                  <div style={{ background: "#F7F4EF", padding: "26px", borderRadius: "20px", border: "1px solid rgba(17,17,17,0.08)" }}>
                    <h2 style={{ fontSize: "1.2rem", fontWeight: 800, color: "#111111", marginBottom: "14px" }}>
                      Delivery &amp; Payment
                    </h2>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "12px", marginBottom: "18px" }}>
                      {[
                        { id: "standard", label: "Standard (3–5 Days)", sub: subtotal >= 999 ? "FREE" : `₹${shippingFee}` },
                        { id: "express", label: "Express Air (1–2 Days)", sub: "+₹149" },
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setDeliveryMethod(opt.id as any)}
                          style={{
                            padding: "14px",
                            borderRadius: "14px",
                            border: deliveryMethod === opt.id ? "2px solid #111111" : "1px solid rgba(17,17,17,0.12)",
                            background: "#FFFFFF",
                            textAlign: "left",
                            cursor: "pointer",
                          }}
                        >
                          <strong style={{ display: "block", fontSize: "0.9rem", color: "#111111" }}>{opt.label}</strong>
                          <span style={{ fontSize: "0.8rem", color: "#5c5852" }}>{opt.sub}</span>
                        </button>
                      ))}
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "10px" }}>
                      {[
                        { id: "upi", label: "UPI / GPay" },
                        { id: "cod", label: "Cash on Delivery" },
                      ].map((pm) => (
                        <button
                          key={pm.id}
                          type="button"
                          onClick={() => setPaymentMethod(pm.id as any)}
                          style={{
                            padding: "12px",
                            borderRadius: "12px",
                            border: paymentMethod === pm.id ? "2px solid #111111" : "1px solid rgba(17,17,17,0.12)",
                            background: paymentMethod === pm.id ? "#111111" : "#FFFFFF",
                            color: paymentMethod === pm.id ? "#E8C99F" : "#111111",
                            fontWeight: 700,
                            fontSize: "0.84rem",
                            cursor: "pointer",
                          }}
                        >
                          {pm.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Order Summary */}
                <div style={{ background: "#F7F4EF", padding: "26px", borderRadius: "22px", border: "1px solid rgba(17,17,17,0.08)", position: "sticky", top: "94px" }}>
                  <h3 style={{ fontSize: "1.2rem", fontWeight: 800, color: "#111111", marginBottom: "16px" }}>
                    Bag Summary
                  </h3>

                  <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "18px" }}>
                    {items.map((it) => (
                      <div key={it.product.id} style={{ display: "flex", alignItems: "center", gap: "10px", background: "#FFFFFF", padding: "10px", borderRadius: "12px" }}>
                        <img src={it.product.image} alt={it.product.title} style={{ width: "48px", height: "48px", borderRadius: "8px", objectFit: "cover" }} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: "0.84rem", fontWeight: 700, color: "#111111", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                            {it.product.title}
                          </div>
                          <div style={{ fontSize: "0.75rem", color: "#5c5852" }}>Qty: {it.quantity}</div>
                        </div>
                        <strong style={{ fontSize: "0.88rem" }}>₹{(it.product.price * it.quantity).toLocaleString("en-IN")}</strong>
                      </div>
                    ))}
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "10px", fontSize: "0.9rem", borderTop: "1px solid rgba(17,17,17,0.1)", paddingTop: "14px", marginBottom: "18px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <span style={{ color: "#5c5852" }}>Subtotal</span>
                      <strong>₹{subtotal.toLocaleString("en-IN")}</strong>
                    </div>
                    {discountAmount > 0 && (
                      <div style={{ display: "flex", justifyContent: "space-between", color: "#059669" }}>
                        <span>Discount</span>
                        <strong>-₹{discountAmount.toLocaleString("en-IN")}</strong>
                      </div>
                    )}
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <span style={{ color: "#5c5852" }}>Shipping</span>
                      <strong>{finalShippingFee === 0 ? "FREE" : `₹${finalShippingFee}`}</strong>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "1.15rem", fontWeight: 800, paddingTop: "8px", borderTop: "1px solid rgba(17,17,17,0.1)" }}>
                      <span>Total</span>
                      <span>₹{finalTotal.toLocaleString("en-IN")}</span>
                    </div>
                  </div>

                  {orderError && (
                    <div
                      style={{
                        background: "#fef2f2",
                        border: "1px solid #fecaca",
                        color: "#b91c1c",
                        padding: "10px 14px",
                        borderRadius: "10px",
                        fontSize: "0.84rem",
                        fontWeight: 600,
                        marginBottom: "14px",
                      }}
                    >
                      {orderError}
                    </div>
                  )}

                  <button type="submit" disabled={submitting} className="btn-champagne" style={{ width: "100%", padding: "14px 20px" }}>
                    <span>{submitting ? "Placing Order..." : `Place Order (₹${finalTotal.toLocaleString("en-IN")})`}</span>
                    <Icon name="arrow-right" style={{ width: "15px", height: "15px" }} />
                  </button>
                </div>
              </form>
            )}
          </div>
        </section>
      </main>

      <Footer />
      <WhatsAppFloat />
    </>
  );
}
