"use client";

import React, { useState } from "react";
import Link from "next/link";
import { TopBar } from "@/components/TopBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { ProductQuickView } from "@/components/ProductQuickView";
import { FashionProductCard } from "@/components/FashionSections";
import { PRODUCTS, Product } from "@/data/products";

export default function BrandsPage() {
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  return (
    <>
      <TopBar />
      <Header />

      <main style={{ backgroundColor: "#FFFFFF", minHeight: "100vh" }}>
        <section className="fashion-page-hero">
          <div className="container">
            <div className="fashion-breadcrumb">
              <Link href="/">Home</Link>
              <span>/</span>
              <span className="current">SHK Signature</span>
            </div>
            <h1 className="fashion-page-title">
              SHK <span>Signature Line</span>
            </h1>
            <p className="fashion-page-subtitle">
              Our in-house studio essentials crafted in heavyweight combed cotton, French terry fleece, and indigo denim.
            </p>
          </div>
        </section>

        <section style={{ padding: "48px 0 84px", backgroundColor: "#FFFFFF" }}>
          <div className="container">
            <div className="fashion-products-4grid">
              {PRODUCTS.map((product) => (
                <FashionProductCard
                  key={product.id}
                  product={product}
                  onSelect={setQuickViewProduct}
                />
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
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
