"use client";

import React from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { PRODUCTS } from "@/data/products";
import { Icon } from "./SvgSprite";

export function WishlistDrawer() {
  const { wishlist, isWishlistOpen, closeWishlist, toggleWishlist, addToCart } = useCart();

  if (!isWishlistOpen) return null;

  const wishlistedProducts = PRODUCTS.filter((p) => wishlist.includes(p.id));

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1100,
        display: "flex",
        justifyContent: "flex-end",
        backgroundColor: "rgba(17, 17, 17, 0.7)",
        backdropFilter: "blur(4px)",
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) closeWishlist();
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "440px",
          height: "100%",
          backgroundColor: "#FFFFFF",
          display: "flex",
          flexDirection: "column",
          boxShadow: "0 20px 50px rgba(17,17,17,0.25)",
        }}
      >
        <div
          style={{
            padding: "20px 24px",
            borderBottom: "1px solid rgba(17,17,17,0.08)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: "#111111",
            color: "#FFFFFF",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "50%",
                background: "#E8C99F",
                color: "#111111",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Icon name="heart" style={{ width: "17px", height: "17px" }} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 700, color: "#FFFFFF" }}>
                Saved Wishlist
              </h3>
              <span style={{ fontSize: "0.75rem", color: "#E8C99F" }}>
                {wishlist.length} {wishlist.length === 1 ? "style" : "styles"} saved
              </span>
            </div>
          </div>

          <button
            onClick={closeWishlist}
            style={{
              background: "rgba(255, 255, 255, 0.1)",
              border: "none",
              color: "#FFFFFF",
              width: "32px",
              height: "32px",
              borderRadius: "50%",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
            aria-label="Close wishlist"
          >
            <Icon name="x" />
          </button>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "20px 24px" }}>
          {wishlistedProducts.length === 0 ? (
            <div style={{ textAlign: "center", padding: "54px 16px" }}>
              <p style={{ color: "#111111", fontWeight: 700, marginBottom: "6px" }}>
                Your Wishlist is Empty
              </p>
              <p style={{ color: "#5c5852", fontSize: "0.86rem", marginBottom: "20px" }}>
                Save your favorite SHK garments to revisit them anytime.
              </p>
              <Link href="/products" onClick={closeWishlist} className="btn-champagne">
                Shop Clothing
              </Link>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              {wishlistedProducts.map((p) => (
                <div
                  key={p.id}
                  style={{
                    display: "flex",
                    gap: "12px",
                    alignItems: "center",
                    background: "#F7F4EF",
                    padding: "12px",
                    borderRadius: "14px",
                  }}
                >
                  <img
                    src={p.image}
                    alt={p.title}
                    style={{ width: "64px", height: "64px", borderRadius: "10px", objectFit: "cover" }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: "0.88rem", fontWeight: 700, color: "#111111" }}>
                      {p.title}
                    </div>
                    <div style={{ fontSize: "0.84rem", fontWeight: 800, color: "#111111", marginTop: "2px" }}>
                      ₹{p.price.toLocaleString("en-IN")}
                    </div>
                    <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
                      <button
                        type="button"
                        onClick={() => addToCart(p, 1)}
                        style={{
                          padding: "5px 12px",
                          borderRadius: "999px",
                          border: "none",
                          background: "#111111",
                          color: "#E8C99F",
                          fontSize: "0.74rem",
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        Add to Bag
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(p.id)}
                        style={{
                          padding: "5px 10px",
                          borderRadius: "999px",
                          border: "1px solid rgba(17,17,17,0.16)",
                          background: "#FFFFFF",
                          color: "#5c5852",
                          fontSize: "0.74rem",
                          cursor: "pointer",
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
