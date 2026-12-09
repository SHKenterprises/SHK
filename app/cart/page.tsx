"use client";

import React, { useState } from "react";
import Link from "next/link";
import { TopBar } from "@/components/TopBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { Icon } from "@/components/SvgSprite";
import { useCart } from "@/context/CartContext";

export default function CartPage() {
  const {
    items,
    removeFromCart,
    updateQuantity,
    itemCount,
    subtotal,
    discountAmount,
    appliedCoupon,
    availableCoupons,
    applyCoupon,
    removeCoupon,
    shippingFee,
    grandTotal,
    clearCart,
  } = useCart();

  const [couponInput, setCouponInput] = useState("");
  const [couponMsg, setCouponMsg] = useState<{ text: string; error: boolean } | null>(null);

  const handleApplyCoupon = (codeToApply?: string) => {
    const code = codeToApply || couponInput;
    if (!code) return;
    const res = applyCoupon(code);
    setCouponMsg({ text: res.message, error: !res.success });
    if (res.success) {
      setCouponInput("");
    }
  };

  return (
    <>
      <TopBar />
      <Header />

      <main style={{ backgroundColor: "#FFFFFF", minHeight: "100vh", color: "#111111" }}>
        <section className="fashion-page-hero">
          <div className="container">
            <div className="fashion-breadcrumb">
              <Link href="/">Home</Link>
              <span>/</span>
              <span className="current">Shopping Bag</span>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-end",
                flexWrap: "wrap",
                gap: "16px",
              }}
            >
              <div>
                <h1 className="fashion-page-title">
                  Your Shopping <span>Bag</span>
                </h1>
                <p className="fashion-page-subtitle">
                  {itemCount > 0
                    ? `${itemCount} curated ${itemCount === 1 ? "piece" : "pieces"} ready for express dispatch.`
                    : "Review your selected SHK ENTERPRISES garments and apply seasonal offers."}
                </p>
              </div>

              {items.length > 0 && (
                <button
                  type="button"
                  onClick={clearCart}
                  style={{
                    background: "#F7F4EF",
                    border: "1px solid rgba(17, 17, 17, 0.14)",
                    color: "#111111",
                    padding: "9px 18px",
                    borderRadius: "999px",
                    fontSize: "0.82rem",
                    fontWeight: 600,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >
                  <Icon name="trash" style={{ width: "14px", height: "14px" }} />
                  Clear Bag
                </button>
              )}
            </div>
          </div>
        </section>

        <section style={{ padding: "48px 0 84px 0", backgroundColor: "#FFFFFF" }}>
          <div className="container">
            {items.length === 0 ? (
              <div
                style={{
                  background: "#F7F4EF",
                  borderRadius: "24px",
                  padding: "64px 24px",
                  textAlign: "center",
                  border: "1px solid rgba(17, 17, 17, 0.08)",
                  maxWidth: "600px",
                  margin: "0 auto",
                }}
              >
                <div
                  style={{
                    width: "80px",
                    height: "80px",
                    borderRadius: "50%",
                    background: "#FFFFFF",
                    border: "1px solid #E8C99F",
                    color: "#111111",
                    display: "grid",
                    placeItems: "center",
                    margin: "0 auto 24px auto",
                  }}
                >
                  <Icon name="cart" style={{ width: "34px", height: "34px" }} />
                </div>

                <h2 style={{ fontSize: "1.55rem", fontWeight: 800, color: "#111111", marginBottom: "8px" }}>
                  Your Shopping Bag is Empty
                </h2>
                <p style={{ color: "#5c5852", fontSize: "0.95rem", lineHeight: 1.6, maxWidth: "420px", margin: "0 auto 28px auto" }}>
                  You haven&apos;t added any pieces yet. Explore our latest tees, heavyweight hoodies, denim jackets, and tailored trousers.
                </p>

                <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
                  <Link href="/products" className="btn-champagne">
                    <span>Shop All Styles</span>
                    <Icon name="arrow-right" style={{ width: "15px", height: "15px" }} />
                  </Link>
                  <Link href="/collections" className="btn-luxury-black">
                    Explore Collections
                  </Link>
                </div>
              </div>
            ) : (
              <div style={{ alignItems: "start" }} className="cart-grid-layout">
                <div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                    {items.map((item) => (
                      <div
                        key={item.product.id}
                        style={{
                          background: "#FFFFFF",
                          borderRadius: "20px",
                          padding: "20px",
                          border: "1px solid rgba(17, 17, 17, 0.1)",
                          boxShadow: "0 6px 20px rgba(17, 17, 17, 0.04)",
                        }}
                        className="cart-item-row"
                      >
                        <Link
                          href={`/products/${item.product.slug}`}
                          className="cart-item-thumb"
                          style={{
                            borderRadius: "14px",
                            overflow: "hidden",
                            background: "#F7F4EF",
                          }}
                        >
                          <img src={item.product.image} alt={item.product.title} />
                        </Link>

                        <div className="cart-item-details">
                          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                            <span
                              style={{
                                background: "#111111",
                                color: "#E8C99F",
                                fontSize: "0.7rem",
                                fontWeight: 700,
                                padding: "3px 9px",
                                borderRadius: "999px",
                              }}
                            >
                              {item.product.brand || "SHK Enterprises"}
                            </span>
                            <span style={{ fontSize: "0.74rem", color: "#5c5852" }}>
                              {item.product.meta}
                            </span>
                          </div>

                          <Link
                            href={`/products/${item.product.slug}`}
                            className="cart-item-title"
                            style={{ color: "#111111", fontWeight: 700 }}
                          >
                            {item.product.title}
                          </Link>

                          <div style={{ fontSize: "0.8rem", color: "#5c5852", marginTop: "4px" }}>
                            {item.product.specs?.slice(0, 3).join(" · ")}
                          </div>
                        </div>

                        <div
                          className="cart-qty-ctrl"
                          style={{
                            display: "flex",
                            alignItems: "center",
                            background: "#F7F4EF",
                            borderRadius: "999px",
                            border: "1px solid rgba(17, 17, 17, 0.14)",
                            padding: "4px 8px",
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                            aria-label="Decrease quantity"
                            style={{
                              background: "none",
                              border: "none",
                              color: "#111111",
                              width: "26px",
                              height: "26px",
                              cursor: "pointer",
                              display: "grid",
                              placeItems: "center",
                              fontSize: "1.1rem",
                              fontWeight: 700,
                            }}
                          >
                            -
                          </button>
                          <span
                            style={{
                              width: "32px",
                              textAlign: "center",
                              fontWeight: 800,
                              fontSize: "0.9rem",
                              color: "#111111",
                            }}
                          >
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                            aria-label="Increase quantity"
                            style={{
                              background: "none",
                              border: "none",
                              color: "#111111",
                              width: "26px",
                              height: "26px",
                              cursor: "pointer",
                              display: "grid",
                              placeItems: "center",
                              fontSize: "1.1rem",
                              fontWeight: 700,
                            }}
                          >
                            +
                          </button>
                        </div>

                        <div className="cart-price-col" style={{ textAlign: "right", minWidth: "105px" }}>
                          <div style={{ fontSize: "1.1rem", fontWeight: 800, color: "#111111", marginBottom: "2px" }}>
                            ₹{(item.product.price * item.quantity).toLocaleString("en-IN")}
                          </div>
                          {item.product.originalPrice > item.product.price && (
                            <div style={{ fontSize: "0.78rem", color: "#8c857d", textDecoration: "line-through", marginBottom: "8px" }}>
                              ₹{(item.product.originalPrice * item.quantity).toLocaleString("en-IN")}
                            </div>
                          )}
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.product.id)}
                            style={{
                              background: "none",
                              border: "none",
                              color: "#5c5852",
                              cursor: "pointer",
                              padding: "4px",
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "4px",
                              fontSize: "0.78rem",
                              fontWeight: 600,
                            }}
                          >
                            <Icon name="trash" style={{ width: "14px", height: "14px" }} />
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div style={{ marginTop: "24px" }}>
                    <Link
                      href="/products"
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "8px",
                        color: "#111111",
                        fontSize: "0.9rem",
                        fontWeight: 700,
                      }}
                    >
                      <Icon name="chevron-left" style={{ width: "16px", height: "16px" }} />
                      Continue Shopping
                    </Link>
                  </div>
                </div>

                <div
                  style={{
                    background: "#F7F4EF",
                    borderRadius: "22px",
                    padding: "26px",
                    border: "1px solid rgba(17, 17, 17, 0.08)",
                    position: "sticky",
                    top: "94px",
                  }}
                >
                  <h3 style={{ fontSize: "1.22rem", fontWeight: 800, color: "#111111", margin: "0 0 18px 0" }}>
                    Order Summary
                  </h3>

                  <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "20px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", color: "#5c5852", fontSize: "0.92rem" }}>
                      <span>Subtotal ({itemCount} items)</span>
                      <strong style={{ color: "#111111" }}>₹{subtotal.toLocaleString("en-IN")}</strong>
                    </div>

                    {discountAmount > 0 && appliedCoupon && (
                      <div style={{ display: "flex", justifyContent: "space-between", color: "#059669", fontSize: "0.92rem" }}>
                        <span>Promo ({appliedCoupon.code})</span>
                        <strong>-₹{discountAmount.toLocaleString("en-IN")}</strong>
                      </div>
                    )}

                    <div style={{ display: "flex", justifyContent: "space-between", color: "#5c5852", fontSize: "0.92rem" }}>
                      <span>Shipping</span>
                      {shippingFee === 0 || subtotal >= 999 ? (
                        <strong style={{ color: "#059669" }}>FREE</strong>
                      ) : (
                        <strong style={{ color: "#111111" }}>₹{shippingFee}</strong>
                      )}
                    </div>

                    <div style={{ display: "flex", justifyContent: "space-between", color: "#8c857d", fontSize: "0.82rem" }}>
                      <span>Taxes (GST)</span>
                      <span>Included in price</span>
                    </div>

                    <div style={{ height: "1px", background: "rgba(17, 17, 17, 0.1)", margin: "4px 0" }} />

                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                      <span style={{ fontSize: "1.05rem", fontWeight: 700, color: "#111111" }}>Total Payable</span>
                      <span style={{ fontSize: "1.45rem", fontWeight: 800, color: "#111111" }}>
                        ₹{grandTotal.toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>

                  <div style={{ marginBottom: "24px" }}>
                    {appliedCoupon ? (
                      <div
                        style={{
                          background: "#ecfdf5",
                          border: "1px solid #a7f3d0",
                          borderRadius: "12px",
                          padding: "10px 14px",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <div>
                          <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "#059669" }}>
                            Code {appliedCoupon.code} Applied!
                          </div>
                          <div style={{ fontSize: "0.74rem", color: "#047857" }}>
                            Saved ₹{discountAmount.toLocaleString("en-IN")}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={removeCoupon}
                          style={{
                            background: "none",
                            border: "none",
                            color: "#dc2626",
                            fontSize: "0.78rem",
                            cursor: "pointer",
                            fontWeight: 700,
                          }}
                        >
                          Remove
                        </button>
                      </div>
                    ) : (
                      <div>
                        <div style={{ display: "flex", gap: "8px", marginBottom: "8px" }}>
                          <input
                            type="text"
                            placeholder="Promo code"
                            value={couponInput}
                            onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                            style={{
                              flex: 1,
                              background: "#FFFFFF",
                              border: "1px solid rgba(17, 17, 17, 0.14)",
                              borderRadius: "10px",
                              padding: "10px 14px",
                              color: "#111111",
                              fontSize: "0.85rem",
                              textTransform: "uppercase",
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => handleApplyCoupon()}
                            style={{
                              background: "#111111",
                              border: "none",
                              color: "#E8C99F",
                              borderRadius: "10px",
                              padding: "10px 18px",
                              fontSize: "0.85rem",
                              fontWeight: 700,
                              cursor: "pointer",
                            }}
                          >
                            Apply
                          </button>
                        </div>

                        {couponMsg && (
                          <div
                            style={{
                              fontSize: "0.76rem",
                              color: couponMsg.error ? "#dc2626" : "#059669",
                              marginBottom: "8px",
                            }}
                          >
                            {couponMsg.text}
                          </div>
                        )}

                        {availableCoupons && availableCoupons.length > 0 && (
                          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginTop: "6px" }}>
                            {availableCoupons.slice(0, 3).map((c) => (
                              <button
                                key={c.code}
                                type="button"
                                onClick={() => handleApplyCoupon(c.code)}
                                style={{
                                  background: "#FFFFFF",
                                  border: "1px dashed rgba(17, 17, 17, 0.25)",
                                  color: "#111111",
                                  borderRadius: "6px",
                                  padding: "3px 8px",
                                  fontSize: "0.72rem",
                                  cursor: "pointer",
                                  fontWeight: 700,
                                }}
                              >
                                {c.code} ({c.type === "percent" ? `${c.value}% Off` : `₹${c.value} Flat`})
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <Link
                    href="/checkout"
                    className="btn-champagne"
                    style={{ width: "100%", padding: "14px 20px", fontSize: "0.96rem", marginBottom: "18px" }}
                  >
                    <span>Proceed to Checkout</span>
                    <Icon name="arrow-right" style={{ width: "16px", height: "16px" }} />
                  </Link>

                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                      fontSize: "0.78rem",
                      color: "#5c5852",
                      borderTop: "1px solid rgba(17, 17, 17, 0.1)",
                      paddingTop: "16px",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <Icon name="truck" style={{ width: "15px", height: "15px", color: "#111111" }} />
                      <span>Free Shipping on orders above ₹999</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <Icon name="shield-check" style={{ width: "15px", height: "15px", color: "#111111" }} />
                      <span>7-Day Easy Returns &amp; Size Exchanges</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <Icon name="check" style={{ width: "15px", height: "15px", color: "#059669" }} />
                      <span>100% Secure UPI, Cards &amp; COD</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer onSelectCategory={() => {}} />
      <WhatsAppFloat />
    </>
  );
}
