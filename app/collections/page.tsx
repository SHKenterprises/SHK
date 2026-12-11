"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { TopBar } from "@/components/TopBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { ProductQuickView } from "@/components/ProductQuickView";
import { FashionProductCard } from "@/components/FashionSections";
import { Product } from "@/data/products";
import { useStoreCategories } from "@/lib/useCategories";
import { useStoreProducts } from "@/lib/useProducts";

function CollectionsInner() {
  const searchParams = useSearchParams();
  const initialCat = searchParams.get("category") || "all";
  const categories = useStoreCategories();
  const products = useStoreProducts();

  const [activeCategory, setActiveCategory] = useState(initialCat);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  useEffect(() => {
    const cat = searchParams.get("category");
    if (cat) setActiveCategory(cat);
  }, [searchParams]);

  const filteredProducts =
    activeCategory === "all"
      ? products
      : products.filter((p) => p.category === activeCategory);

  return (
      <main style={{ backgroundColor: "#FFFFFF", minHeight: "100vh" }}>
        <section className="fashion-page-hero">
          <div className="container">
            <div className="fashion-breadcrumb">
              <Link href="/">Home</Link>
              <span>/</span>
              <span className="current">Collections</span>
            </div>
            <div className="fashion-hero-kicker" style={{ marginBottom: "8px" }}>
              <span>CURATED BY SHK ENTERPRISES</span>
              <span className="fashion-hero-kicker-line" />
            </div>
            <h1 className="fashion-page-title">
              Explore Our <span>Collections</span>
            </h1>
            <p className="fashion-page-subtitle">
              Discover timeless silhouettes across Men&apos;s Wear, Women&apos;s Wear, Heavyweight Tees, Fleece Hoodies, Denim Jackets, and Utility Trousers.
            </p>
          </div>
        </section>

        {/* Image-Only Compact Collection Cards */}
        <section style={{ padding: "32px 0 28px", backgroundColor: "#FFFFFF" }}>
          <div className="container">
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(min(175px, 100%), 1fr))",
                gap: "14px",
              }}
            >
              {categories.map((cat) => {
                const catKey = cat.slug || cat.id;
                const isSelected = activeCategory === catKey;

                return (
                  <button
                    key={cat.id}
                    type="button"
                    aria-label={cat.name}
                    title={cat.name}
                    onClick={() => {
                      setActiveCategory(isSelected ? "all" : catKey);
                      const grid = document.getElementById("collection-pieces");
                      if (grid) grid.scrollIntoView({ behavior: "smooth" });
                    }}
                    style={{
                      background: "#F7F4EF",
                      border: isSelected
                        ? "2px solid #111111"
                        : "1px solid rgba(17,17,17,0.08)",
                      borderRadius: "14px",
                      overflow: "hidden",
                      padding: 0,
                      cursor: "pointer",
                      aspectRatio: "4 / 3",
                      boxShadow: isSelected
                        ? "0 12px 26px rgba(17,17,17,0.14)"
                        : "0 4px 14px rgba(17,17,17,0.05)",
                      transition: "transform 0.22s ease, box-shadow 0.22s ease",
                      display: "block",
                      width: "100%",
                    }}
                  >
                    <img
                      src={cat.image || "/images/polo-street-editorial.jpeg"}
                      alt={cat.name}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        objectPosition: "top center",
                        display: "block",
                      }}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Filtered Pieces Grid */}
        <section id="collection-pieces" style={{ padding: "20px 0 84px", backgroundColor: "#FFFFFF" }}>
          <div className="container">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: "12px",
                marginBottom: "24px",
              }}
            >
              <div>
                <h2 style={{ fontSize: "1.55rem", fontWeight: 800, color: "#111111", margin: 0 }}>
                  {activeCategory === "all"
                    ? "All Collection Pieces"
                    : `${categories.find((c) => c.id === activeCategory || c.slug === activeCategory)?.name || ""} Edit`}
                </h2>
                <p style={{ color: "#5c5852", fontSize: "0.88rem", marginTop: "4px" }}>
                  Showing {filteredProducts.length} curated garments
                </p>
              </div>

              <div className="fashion-pill-tabs">
                <button
                  type="button"
                  onClick={() => setActiveCategory("all")}
                  className={`fashion-pill-tab ${activeCategory === "all" ? "active" : ""}`}
                >
                  All
                </button>
                {categories.map((cat) => {
                  const catKey = cat.slug || cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setActiveCategory(catKey)}
                      className={`fashion-pill-tab ${activeCategory === catKey ? "active" : ""}`}
                    >
                      {cat.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="fashion-products-4grid">
              {filteredProducts.map((product) => (
                <FashionProductCard
                  key={product.id}
                  product={product}
                  onSelect={setQuickViewProduct}
                />
              ))}
            </div>
          </div>
        </section>
      {quickViewProduct && (
        <ProductQuickView
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />
      )}
    </main>
  );
}

export default function CollectionsPage() {
  return (
    <>
      <TopBar />
      <Header />
      <Suspense
        fallback={
          <div style={{ background: "#FFFFFF", minHeight: "80vh", color: "#111111", display: "grid", placeItems: "center" }}>
            Loading Collections...
          </div>
        }
      >
        <CollectionsInner />
      </Suspense>
      <Footer />
      <WhatsAppFloat />
    </>
  );
}
