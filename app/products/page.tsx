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
import { getProducts } from "@/lib/supabaseService";

const CLOTHING_CATEGORY_IDS = new Set([
  "mens",
  "womens",
  "tshirts",
  "hoodies",
  "jackets",
  "trousers",
]);

function ShopCatalogInner() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "all";
  const initialFilter = searchParams.get("filter") || "all";
  const initialSearch = searchParams.get("search") || "";

  const [productsList, setProductsList] = useState<Product[]>(PRODUCTS);
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [activeFilter, setActiveFilter] = useState(initialFilter);
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [sortBy, setSortBy] = useState<"recommended" | "price-asc" | "price-desc" | "rating">("recommended");
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  useEffect(() => {
    getProducts()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const clothingOnly = data.filter((p) =>
            CLOTHING_CATEGORY_IDS.has((p.category || "").toLowerCase())
          );
          if (clothingOnly.length > 0) {
            setProductsList(clothingOnly);
          }
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const cat = searchParams.get("category");
    setActiveCategory(cat || "all");
    const flt = searchParams.get("filter");
    setActiveFilter(flt || "all");
    const q = searchParams.get("search");
    if (q !== null) setSearchQuery(q);
  }, [searchParams]);

  const filtered = productsList.filter((item) => {
    if (activeCategory !== "all" && item.category !== activeCategory) {
      return false;
    }
    if (activeFilter === "sale" && item.discount < 30) {
      return false;
    }
    if (activeFilter === "bestsellers" && item.reviewsCount < 110) {
      return false;
    }

    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.title.toLowerCase().includes(q) ||
      item.shortDesc.toLowerCase().includes(q) ||
      item.meta.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.specs.some((s) => s.toLowerCase().includes(q))
    );
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === "price-asc") return a.price - b.price;
    if (sortBy === "price-desc") return b.price - a.price;
    if (sortBy === "rating") return b.rating - a.rating;
    return 0;
  });

  const pageHeading =
    activeFilter === "new"
      ? "New Arrivals"
      : activeFilter === "bestsellers"
      ? "Our Bestsellers"
      : activeFilter === "sale"
      ? "Seasonal Sale — Up to 50% Off"
      : "Shop All Styles";

  return (
      <main style={{ backgroundColor: "#FFFFFF", minHeight: "100vh" }}>
        <section className="fashion-page-hero">
          <div className="container">
            <div className="fashion-breadcrumb">
              <Link href="/">Home</Link>
              <span>/</span>
              <span className="current">Shop</span>
            </div>
            <div className="fashion-hero-kicker" style={{ marginBottom: "8px" }}>
              <span>SHK APPAREL CATALOG</span>
              <span className="fashion-hero-kicker-line" />
            </div>
            <h1 className="fashion-page-title">
              {pageHeading.split(" ").slice(0, -1).join(" ")}{" "}
              <span>{pageHeading.split(" ").slice(-1)}</span>
            </h1>
            <p className="fashion-page-subtitle">
              Heavyweight 240–440 GSM tees, structured hoodies, indigo denim outerwear, and utility trousers crafted for modern confidence.
            </p>
          </div>
        </section>

        <section style={{ padding: "36px 0 84px", backgroundColor: "#FFFFFF" }}>
          <div className="container">
            <div className="fashion-filter-bar">
              <div className="fashion-pill-tabs">
                <button
                  type="button"
                  onClick={() => {
                    setActiveCategory("all");
                    setActiveFilter("all");
                  }}
                  className={`fashion-pill-tab ${
                    activeCategory === "all" && activeFilter === "all" ? "active" : ""
                  }`}
                >
                  All Clothing ({productsList.length})
                </button>
                {CLOTHING_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setActiveCategory(cat.id);
                      setActiveFilter("all");
                    }}
                    className={`fashion-pill-tab ${
                      activeCategory === cat.id ? "active" : ""
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                <div style={{ position: "relative" }}>
                  <input
                    type="text"
                    placeholder="Search tees, hoodies, denim..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{
                      padding: "9px 34px 9px 36px",
                      borderRadius: "999px",
                      border: "1px solid rgba(17,17,17,0.16)",
                      background: "#F7F4EF",
                      fontSize: "0.84rem",
                      color: "#111111",
                      minWidth: "220px",
                    }}
                  />
                  <span
                    style={{
                      position: "absolute",
                      left: "12px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      color: "#5c5852",
                      display: "flex",
                    }}
                  >
                    <Icon name="search" style={{ width: "15px", height: "15px" }} />
                  </span>
                </div>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  style={{
                    padding: "9px 16px",
                    borderRadius: "999px",
                    border: "1px solid rgba(17,17,17,0.16)",
                    background: "#FFFFFF",
                    color: "#111111",
                    fontSize: "0.84rem",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  <option value="recommended">Sort: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                </select>
              </div>
            </div>

            {sorted.length === 0 ? (
              <div
                style={{
                  textAlign: "center",
                  padding: "56px 24px",
                  background: "#F7F4EF",
                  borderRadius: "20px",
                }}
              >
                <p style={{ color: "#111111", fontWeight: 700, fontSize: "1.05rem", marginBottom: "12px" }}>
                  No garments matched your current filter.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveCategory("all");
                    setActiveFilter("all");
                    setSearchQuery("");
                  }}
                  className="btn-champagne"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="fashion-products-4grid">
                {sorted.map((product) => (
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
      {quickViewProduct && (
        <ProductQuickView
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />
      )}
    </main>
  );
}

export default function ProductsPage() {
  return (
    <>
      <TopBar />
      <Header />
      <Suspense
        fallback={
          <div style={{ background: "#FFFFFF", minHeight: "80vh", color: "#111111", display: "grid", placeItems: "center" }}>
            Loading Shop...
          </div>
        }
      >
        <ShopCatalogInner />
      </Suspense>
      <Footer />
      <WhatsAppFloat />
    </>
  );
}
