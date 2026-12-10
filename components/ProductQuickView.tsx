"use client";

import React, { useState } from "react";
import { Product } from "@/data/products";
import { useCart } from "@/context/CartContext";
import { Icon } from "./SvgSprite";

interface ProductQuickViewProps {
  product: Product | null;
  onClose: () => void;
  onOpenQuote?: (productName?: string) => void;
}

export function ProductQuickView({
  product,
  onClose,
}: ProductQuickViewProps) {
  const { addToCart, toggleWishlist, isInWishlist } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [selectedImg, setSelectedImg] = useState(0);
  const [selectedSize, setSelectedSize] = useState("M");

  if (!product) return null;

  const isFav = isInWishlist(product.id);
  const unitPrice = product.price;
  const sizes = product.compatibleBikes?.length > 0
    ? product.compatibleBikes
    : ["Size S", "Size M", "Size L", "Size XL"];

  const handleAddToCart = () => {
    addToCart(product, quantity);
    onClose();
  };

  const handleBuyNow = () => {
    addToCart(product, quantity);
    onClose();
    window.location.href = "/checkout";
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1050,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(17, 17, 17, 0.72)",
        backdropFilter: "blur(6px)",
        padding: "16px",
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "860px",
          maxHeight: "90vh",
          overflowY: "auto",
          backgroundColor: "#FFFFFF",
          borderRadius: "22px",
          boxShadow: "0 24px 60px rgba(17, 17, 17, 0.25)",
          position: "relative",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            top: "16px",
            right: "16px",
            zIndex: 10,
            width: "36px",
            height: "36px",
            borderRadius: "50%",
            background: "#F7F4EF",
            border: "1px solid rgba(17,17,17,0.1)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            color: "#111111",
          }}
          aria-label="Close dialog"
        >
          <Icon name="x" />
        </button>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(260px, 100%), 1fr))", gap: "28px", padding: "clamp(20px, 3vw, 32px)" }}>
          {/* Left: Gallery */}
          <div>
            <div
              style={{
                borderRadius: "16px",
                overflow: "hidden",
                border: "1px solid rgba(17,17,17,0.08)",
                backgroundColor: "#F7F4EF",
                aspectRatio: "4 / 5",
                position: "relative",
              }}
            >
              <img
                src={product.gallery[selectedImg] || product.image}
                alt={product.title}
                style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top center" }}
              />
              {product.discount > 0 && (
                <span
                  style={{
                    position: "absolute",
                    top: "12px",
                    left: "12px",
                    background: "#E8C99F",
                    color: "#111111",
                    fontSize: "0.75rem",
                    fontWeight: 800,
                    padding: "4px 10px",
                    borderRadius: "999px",
                  }}
                >
                  {product.discount}% OFF
                </span>
              )}
            </div>

            {product.gallery.length > 1 && (
              <div style={{ display: "flex", gap: "10px", marginTop: "12px" }}>
                {product.gallery.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImg(idx)}
                    style={{
                      width: "60px",
                      height: "60px",
                      borderRadius: "10px",
                      overflow: "hidden",
                      border: selectedImg === idx ? "2px solid #111111" : "1px solid rgba(17,17,17,0.12)",
                      padding: 0,
                      cursor: "pointer",
                      background: "#F7F4EF",
                    }}
                  >
                    <img src={img} alt="Thumb" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Product Info */}
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px", paddingRight: "36px" }}>
              <span style={{ fontSize: "0.76rem", color: "#5c5852", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                {product.meta}
              </span>
              <button
                onClick={() => toggleWishlist(product.id)}
                style={{
                  background: isFav ? "#111111" : "#F7F4EF",
                  border: "1px solid rgba(17,17,17,0.1)",
                  borderRadius: "50%",
                  width: "34px",
                  height: "34px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  color: isFav ? "#E8C99F" : "#111111",
                }}
                title={isFav ? "Saved in Wishlist" : "Save to Wishlist"}
              >
                <Icon name="heart" style={{ width: "16px", height: "16px", fill: isFav ? "currentColor" : "none" }} />
              </button>
            </div>

            <h2 style={{ fontSize: "1.45rem", fontWeight: 800, lineHeight: 1.22, color: "#111111", marginBottom: "10px" }}>
              {product.title}
            </h2>

            <div style={{ display: "flex", alignItems: "baseline", gap: "10px", marginBottom: "14px" }}>
              <span style={{ fontSize: "1.65rem", fontWeight: 800, color: "#111111" }}>
                ₹{unitPrice.toLocaleString("en-IN")}
              </span>
              {product.originalPrice > unitPrice && (
                <span style={{ fontSize: "1.05rem", textDecoration: "line-through", color: "#8c857d" }}>
                  ₹{product.originalPrice.toLocaleString("en-IN")}
                </span>
              )}
              {product.discount > 0 && (
                <span
                  style={{
                    fontSize: "0.75rem",
                    fontWeight: 800,
                    background: "#E8C99F",
                    color: "#111111",
                    padding: "3px 9px",
                    borderRadius: "999px",
                  }}
                >
                  Save {product.discount}%
                </span>
              )}
            </div>

            <p style={{ fontSize: "0.9rem", color: "#5c5852", lineHeight: 1.6, marginBottom: "18px" }}>
              {product.description}
            </p>

            {/* Size Selector */}
            <div style={{ marginBottom: "18px" }}>
              <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "#111111", marginBottom: "8px" }}>
                Select Size
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {sizes.map((sz, idx) => {
                  const active = selectedSize === sz || (idx === 1 && !sizes.includes(selectedSize));
                  return (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      style={{
                        padding: "6px 12px",
                        borderRadius: "999px",
                        border: active ? "1px solid #111111" : "1px solid rgba(17,17,17,0.16)",
                        background: active ? "#111111" : "#FFFFFF",
                        color: active ? "#E8C99F" : "#111111",
                        fontSize: "0.78rem",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity & Add to Bag */}
            <div style={{ display: "flex", gap: "12px", alignItems: "center", marginBottom: "14px" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  border: "1px solid rgba(17,17,17,0.16)",
                  borderRadius: "999px",
                  overflow: "hidden",
                  height: "44px",
                  background: "#F7F4EF",
                }}
              >
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  style={{
                    width: "36px",
                    height: "100%",
                    background: "transparent",
                    border: "none",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#111111",
                  }}
                >
                  <Icon name="minus" style={{ width: "14px", height: "14px" }} />
                </button>
                <span style={{ width: "36px", textAlign: "center", fontWeight: 800, fontSize: "0.95rem", color: "#111111" }}>
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  style={{
                    width: "36px",
                    height: "100%",
                    background: "transparent",
                    border: "none",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#111111",
                  }}
                >
                  <Icon name="plus" style={{ width: "14px", height: "14px" }} />
                </button>
              </div>

              <button
                className="btn-champagne"
                onClick={handleAddToCart}
                style={{ flex: 1, height: "44px", justifyContent: "center" }}
              >
                <Icon name="cart" style={{ width: "16px", height: "16px" }} />
                <span>Add to Bag (₹{(unitPrice * quantity).toLocaleString("en-IN")})</span>
              </button>
            </div>

            <button
              className="btn-luxury-black"
              onClick={handleBuyNow}
              style={{ width: "100%", justifyContent: "center", marginBottom: "18px" }}
            >
              Buy Now
            </button>

            <div style={{ borderTop: "1px solid rgba(17,17,17,0.08)", paddingTop: "14px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px 12px", fontSize: "0.78rem" }}>
                {Object.entries(product.specDetails).slice(0, 4).map(([key, val]) => (
                  <div key={key}>
                    <span style={{ color: "#5c5852" }}>{key}: </span>
                    <strong style={{ color: "#111111" }}>{val}</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
