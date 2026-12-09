"use client";

import React, { useState } from "react";
import Link from "next/link";
import { TopBar } from "@/components/TopBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { Icon } from "@/components/SvgSprite";
import { ProductQuickView } from "@/components/ProductQuickView";
import { FashionProductCard } from "@/components/FashionSections";
import { PRODUCTS, Product } from "@/data/products";
import { useCart } from "@/context/CartContext";

export default function WishlistPage() {
  const { wishlist, addToCart } = useCart();
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [allAdded, setAllAdded] = useState(false);

  const wishlistedProducts = PRODUCTS.filter((p) => wishlist.includes(p.id));

  const handleAddAllToCart = () => {
    wishlistedProducts.forEach((p) => addToCart(p, 1));
    setAllAdded(true);
    setTimeout(() => setAllAdded(false), 2000);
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
              <span className="current">Wishlist</span>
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
                  Saved <span>Wishlist</span>
                </h1>
                <p className="fashion-page-subtitle">
                  {wishlist.length > 0
                    ? `${wishlist.length} curated ${wishlist.length === 1 ? "piece" : "pieces"} saved in your personal wardrobe edit.`
                    : "Tap the heart icon on any style to save your favorites here."}
                </p>
              </div>

              {wishlistedProducts.length > 0 && (
                <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    onClick={handleAddAllToCart}
                    className="btn-champagne"
                  >
                    {allAdded ? "All Added to Bag!" : "Move All to Bag"}
                  </button>
                  <Link href="/cart" className="btn-luxury-black">
                    <Icon name="cart" style={{ width: "16px", height: "16px" }} />
                    <span>View Bag</span>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </section>

        <section style={{ padding: "48px 0 84px 0", backgroundColor: "#FFFFFF" }}>
          <div className="container">
            {wishlistedProducts.length === 0 ? (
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
                  <Icon name="heart" style={{ width: "34px", height: "34px" }} />
                </div>

                <h2 style={{ fontSize: "1.55rem", fontWeight: 800, color: "#111111", marginBottom: "8px" }}>
                  Your Wishlist is Empty
                </h2>
                <p style={{ color: "#5c5852", fontSize: "0.95rem", lineHeight: 1.6, maxWidth: "420px", margin: "0 auto 28px auto" }}>
                  Explore our latest T-Shirts, Hoodies, Jackets, and Trousers and click the heart icon to save items for later.
                </p>

                <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
                  <Link href="/products" className="btn-champagne">
                    <span>Shop Clothing</span>
                    <Icon name="arrow-right" style={{ width: "15px", height: "15px" }} />
                  </Link>
                  <Link href="/collections" className="btn-luxury-black">
                    Explore Collections
                  </Link>
                </div>
              </div>
            ) : (
              <div className="fashion-products-4grid">
                {wishlistedProducts.map((product) => (
                  <FashionProductCard
                    key={product.id}
                    product={product}
                    onSelect={setQuickViewProduct}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer onSelectCategory={() => {}} />
      <WhatsAppFloat />
      {quickViewProduct && (
        <ProductQuickView
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />
      )}
    </>
  );
}
