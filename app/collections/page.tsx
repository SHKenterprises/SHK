"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { TopBar } from "@/components/TopBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { Icon } from "@/components/SvgSprite";
import { ProductQuickView } from "@/components/ProductQuickView";
import { FashionProductCard } from "@/components/FashionSections";
import { PRODUCTS, CLOTHING_CATEGORIES, Product } from "@/data/products";

const COLLECTION_DESCRIPTIONS: Record<string, string> = {
  mens: "Heavyweight oversized tees, structured hoodies, and sharp urban outerwear tailored for modern menswear.",
  womens: "Effortless relaxed silhouettes in organic pure white cotton, warm cream layers, and tailored essentials.",
  tshirts: "240–260 GSM ring-spun combed cotton tees & polo silhouettes crafted for structure and all-day breathability.",
  hoodies: "420–440 GSM French terry & brushed fleece hoodies with double-lined architectural hoods.",
  jackets: "13.5 oz indigo denim trucker jackets and seasonal outerwear with antique brushed hardware.",
  trousers: "Stretch-infused matte black cotton-twill cargo and utility trousers built for crisp movement.",
};

function CollectionsInner() {
  const searchParams = useSearchParams();
  const initialCat = searchParams.get("category") || "all";

  const [activeCategory, setActiveCategory] = useState(initialCat);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  useEffect(() => {
    const cat = searchParams.get("category");
    if (cat) setActiveCategory(cat);
  }, [searchParams]);

  const filteredProducts =
    activeCategory === "all"
      ? PRODUCTS
      : PRODUCTS.filter((p) => p.category === activeCategory);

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

        {/* 6 Visual Collection Cards */}
        <section style={{ padding: "40px 0 36px", backgroundColor: "#FFFFFF" }}>
          <div className="container">
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                gap: "20px",
              }}
            >
              {CLOTHING_CATEGORIES.map((cat) => {
                const count = PRODUCTS.filter((p) => p.category === cat.id).length;
                const isSelected = activeCategory === cat.id;

                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setActiveCategory(isSelected ? "all" : cat.id);
                      const grid = document.getElementById("collection-pieces");
                      if (grid) grid.scrollIntoView({ behavior: "smooth" });
                    }}
                    style={{
                      background: "#FFFFFF",
                      border: isSelected
                        ? "2px solid #111111"
                        : "1px solid rgba(17,17,17,0.08)",
                      borderRadius: "20px",
                      overflow: "hidden",
                      padding: 0,
                      textAlign: "left",
                      cursor: "pointer",
                      boxShadow: isSelected
                        ? "0 16px 34px rgba(17,17,17,0.12)"
                        : "0 6px 20px rgba(17,17,17,0.04)",
                      transition: "transform 0.25s ease, box-shadow 0.25s ease",
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    <div style={{ position: "relative", aspectRatio: "16 / 11", overflow: "hidden", width: "100%", background: "#F7F4EF" }}>
                      <img
                        src={cat.image}
                        alt={cat.label}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                      <span
                        style={{
                          position: "absolute",
                          top: "12px",
                          right: "12px",
                          background: isSelected ? "#E8C99F" : "rgba(17,17,17,0.84)",
                          color: isSelected ? "#111111" : "#FFFFFF",
                          fontSize: "0.72rem",
                          fontWeight: 700,
                          padding: "4px 10px",
                          borderRadius: "999px",
                        }}
                      >
                        {count} {count === 1 ? "Style" : "Styles"}
                      </span>
                    </div>

                    <div style={{ padding: "18px 20px 20px", flex: 1, display: "flex", flexDirection: "column", gap: "8px" }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <h2 style={{ fontSize: "1.15rem", fontWeight: 800, color: "#111111", margin: 0 }}>
                          {cat.label}
                        </h2>
                        <Icon name="arrow-right" style={{ width: "16px", height: "16px", color: "#111111" }} />
                      </div>
                      <p style={{ fontSize: "0.84rem", color: "#5c5852", lineHeight: 1.5, margin: 0 }}>
                        {COLLECTION_DESCRIPTIONS[cat.id]}
                      </p>
                    </div>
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
                    : `${CLOTHING_CATEGORIES.find((c) => c.id === activeCategory)?.label || ""} Edit`}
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
                {CLOTHING_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.id)}
                    className={`fashion-pill-tab ${activeCategory === cat.id ? "active" : ""}`}
                  >
                    {cat.label}
                  </button>
                ))}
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
