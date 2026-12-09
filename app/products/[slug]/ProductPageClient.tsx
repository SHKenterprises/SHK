"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Product } from "@/data/products";
import { useCart } from "@/context/CartContext";
import { Icon } from "@/components/SvgSprite";
import { TopBar } from "@/components/TopBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { FashionProductCard } from "@/components/FashionSections";

interface ProductPageClientProps {
  product: Product;
  relatedProducts: Product[];
}

export function ProductPageClient({
  product,
  relatedProducts,
}: ProductPageClientProps) {
  const router = useRouter();
  const { addToCart, toggleWishlist, isInWishlist } = useCart();
  const [selectedImg, setSelectedImg] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState(
    product.compatibleBikes?.[1] || product.compatibleBikes?.[0] || "Size M"
  );
  const [addedSuccess, setAddedSuccess] = useState(false);

  const isFav = isInWishlist(product.id);
  const sizes =
    product.compatibleBikes && product.compatibleBikes.length > 0
      ? product.compatibleBikes
      : ["Size S", "Size M", "Size L", "Size XL"];

  const handleAddToCart = () => {
    addToCart(product, quantity);
    setAddedSuccess(true);
    setTimeout(() => setAddedSuccess(false), 2000);
  };

  const handleBuyNow = () => {
    addToCart(product, quantity);
    router.push("/checkout");
  };

  return (
    <>
      <TopBar />
      <Header />

      <main style={{ backgroundColor: "#FFFFFF", minHeight: "100vh", paddingBottom: "84px" }}>
        <div className="container" style={{ paddingTop: "28px" }}>
          {/* Breadcrumb */}
          <div style={{ display: "flex", gap: "8px", fontSize: "0.84rem", color: "#5c5852", marginBottom: "24px", flexWrap: "wrap" }}>
            <Link href="/">Home</Link>
            <span>/</span>
            <Link href="/products">Shop</Link>
            <span>/</span>
            <strong style={{ color: "#111111" }}>{product.title}</strong>
          </div>

          {/* Product Main Grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "40px", alignItems: "start", marginBottom: "64px" }}>
            {/* Gallery */}
            <div>
              <div
                style={{
                  borderRadius: "20px",
                  overflow: "hidden",
                  background: "#F7F4EF",
                  border: "1px solid rgba(17,17,17,0.08)",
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
                      top: "14px",
                      left: "14px",
                      background: "#E8C99F",
                      color: "#111111",
                      fontSize: "0.76rem",
                      fontWeight: 800,
                      padding: "5px 12px",
                      borderRadius: "999px",
                    }}
                  >
                    {product.discount}% OFF
                  </span>
                )}
              </div>

              {product.gallery.length > 1 && (
                <div style={{ display: "flex", gap: "12px", marginTop: "14px" }}>
                  {product.gallery.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedImg(idx)}
                      style={{
                        width: "76px",
                        height: "76px",
                        borderRadius: "12px",
                        overflow: "hidden",
                        border: selectedImg === idx ? "2px solid #111111" : "1px solid rgba(17,17,17,0.12)",
                        padding: 0,
                        cursor: "pointer",
                        background: "#F7F4EF",
                      }}
                    >
                      <img src={img} alt="Thumbnail" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Details */}
            <div>
              <span style={{ fontSize: "0.78rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "#5c5852" }}>
                {product.meta}
              </span>
              <h1 style={{ fontSize: "clamp(1.75rem, 3vw, 2.35rem)", fontWeight: 800, color: "#111111", margin: "8px 0 12px", lineHeight: 1.15 }}>
                {product.title}
              </h1>

              <div style={{ display: "flex", alignItems: "baseline", gap: "12px", marginBottom: "18px" }}>
                <span style={{ fontSize: "1.85rem", fontWeight: 800, color: "#111111" }}>
                  ₹{product.price.toLocaleString("en-IN")}
                </span>
                {product.originalPrice > product.price && (
                  <span style={{ fontSize: "1.1rem", color: "#8c857d", textDecoration: "line-through" }}>
                    ₹{product.originalPrice.toLocaleString("en-IN")}
                  </span>
                )}
                {product.discount > 0 && (
                  <span className="fashion-discount-pill">{product.discount}% OFF</span>
                )}
              </div>

              <p style={{ fontSize: "0.96rem", color: "#5c5852", lineHeight: 1.7, marginBottom: "22px" }}>
                {product.description}
              </p>

              {/* Size selector */}
              <div style={{ marginBottom: "22px" }}>
                <div style={{ fontSize: "0.84rem", fontWeight: 700, color: "#111111", marginBottom: "10px" }}>
                  Select Size
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                  {sizes.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      style={{
                        padding: "8px 16px",
                        borderRadius: "999px",
                        border: selectedSize === sz ? "1px solid #111111" : "1px solid rgba(17,17,17,0.16)",
                        background: selectedSize === sz ? "#111111" : "#FFFFFF",
                        color: selectedSize === sz ? "#E8C99F" : "#111111",
                        fontSize: "0.82rem",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              {/* Qty & Actions */}
              <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "16px" }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    background: "#F7F4EF",
                    borderRadius: "999px",
                    border: "1px solid rgba(17,17,17,0.14)",
                    padding: "4px 10px",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    style={{ width: "32px", height: "36px", border: "none", background: "none", cursor: "pointer", fontWeight: 700 }}
                  >
                    -
                  </button>
                  <span style={{ width: "32px", textAlign: "center", fontWeight: 800 }}>{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    style={{ width: "32px", height: "36px", border: "none", background: "none", cursor: "pointer", fontWeight: 700 }}
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="btn-champagne"
                  style={{ flex: 1, minWidth: "200px" }}
                >
                  <Icon name={addedSuccess ? "check" : "cart"} style={{ width: "16px", height: "16px" }} />
                  <span>{addedSuccess ? "Added to Bag!" : "Add to Bag"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  style={{
                    width: "48px",
                    height: "48px",
                    borderRadius: "50%",
                    border: "1px solid rgba(17,17,17,0.16)",
                    background: isFav ? "#111111" : "#FFFFFF",
                    color: isFav ? "#E8C99F" : "#111111",
                    display: "grid",
                    placeItems: "center",
                    cursor: "pointer",
                  }}
                  aria-label="Toggle wishlist"
                >
                  <Icon name="heart" style={{ width: "18px", height: "18px", fill: isFav ? "currentColor" : "none" }} />
                </button>
              </div>

              <button
                type="button"
                onClick={handleBuyNow}
                className="btn-luxury-black"
                style={{ width: "100%", marginBottom: "24px" }}
              >
                Buy Now
              </button>

              {/* Fabric & Care Details */}
              <div style={{ background: "#F7F4EF", borderRadius: "16px", padding: "20px", border: "1px solid rgba(17,17,17,0.08)" }}>
                <h3 style={{ fontSize: "0.95rem", fontWeight: 800, color: "#111111", marginBottom: "12px" }}>
                  Fabric &amp; Craftsmanship Details
                </h3>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px 16px", fontSize: "0.84rem" }}>
                  {Object.entries(product.specDetails).map(([k, v]) => (
                    <div key={k}>
                      <span style={{ color: "#5c5852" }}>{k}: </span>
                      <strong style={{ color: "#111111" }}>{v}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Related Styles */}
          {relatedProducts && relatedProducts.length > 0 && (
            <div>
              <h2 style={{ fontSize: "1.5rem", fontWeight: 800, color: "#111111", marginBottom: "20px" }}>
                You May Also Like
              </h2>
              <div className="fashion-products-4grid">
                {relatedProducts.slice(0, 4).map((item) => (
                  <FashionProductCard
                    key={item.id}
                    product={item}
                    onSelect={(p) => router.push(`/products/${p.slug}`)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
      <WhatsAppFloat />
    </>
  );
}
