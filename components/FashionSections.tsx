"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Product } from "@/data/products";
import { useStoreProducts } from "@/lib/useProducts";
import { useStoreCategories } from "@/lib/useCategories";
import { useCart } from "@/context/CartContext";
import { Icon } from "./SvgSprite";
import { ProductQuickView } from "./ProductQuickView";

function useClothingProducts() {
  return useStoreProducts();
}

/* ==========================================================
   REUSABLE CLEAN CLOTHING CARD
   ========================================================== */
export function FashionProductCard({
  product,
  onSelect,
}: {
  product: Product;
  onSelect: (product: Product) => void;
}) {
  const { addToCart, toggleWishlist, isInWishlist } = useCart();
  const [added, setAdded] = useState(false);
  const saved = isInWishlist(product.id);

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  return (
    <div className="fashion-product-card" onClick={() => onSelect(product)}>
      <div className="fashion-product-img-wrap">
        <img src={product.image || "/images/polo-street-editorial.jpeg"} alt={product.title} />
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          className={`fashion-wishlist-btn ${saved ? "saved" : ""}`}
          aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
        >
          <Icon
            name="heart"
            style={{
              width: "16px",
              height: "16px",
              fill: saved ? "currentColor" : "none",
            }}
          />
        </button>
      </div>

      <div className="fashion-product-body">
        <span
          style={{
            fontSize: "0.7rem",
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.08em",
            color: "#5c5852",
          }}
        >
          {product.meta}
        </span>
        <div className="fashion-product-title">{product.title}</div>
        <div className="fashion-product-price-row">
          <span className="fashion-price-now">
            ₹{product.price.toLocaleString("en-IN")}
          </span>
          {product.originalPrice > product.price && (
            <span className="fashion-price-old">
              ₹{product.originalPrice.toLocaleString("en-IN")}
            </span>
          )}
          {product.discount > 0 && (
            <span className="fashion-discount-pill">{product.discount}% OFF</span>
          )}
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className={`fashion-quick-add-btn ${added ? "added" : ""}`}
        >
          <Icon
            name={added ? "check" : "cart"}
            style={{ width: "14px", height: "14px" }}
          />
          <span>{added ? "Added to Cart" : "Add to Cart"}</span>
        </button>
      </div>
    </div>
  );
}

/* ==========================================================
   1. TRUST STRIP (PURE WHITE #FFFFFF)
   ========================================================== */
export function TrustStrip() {
  const items = [
    {
      title: "Free Shipping",
      sub: "On orders above ₹999",
      icon: (
        <Icon
          name="truck"
          style={{ width: "26px", height: "26px", strokeWidth: 1.6 }}
        />
      ),
    },
    {
      title: "Easy Returns",
      sub: "Within 7 Days",
      icon: (
        <Icon
          name="shield-check"
          style={{ width: "26px", height: "26px", strokeWidth: 1.6 }}
        />
      ),
    },
    {
      title: "Premium Quality",
      sub: "Made to Last",
      icon: (
        <svg
          width="26"
          height="26"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6 3h12l4 6-10 13L2 9z" />
          <path d="M2 9h20" />
          <path d="M12 22 8 9l4-6 4 6-4 13z" />
        </svg>
      ),
    },
    {
      title: "24/7 Support",
      sub: "We're Here to Help",
      icon: (
        <svg
          width="26"
          height="26"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
          <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
        </svg>
      ),
    },
  ];

  return (
    <section className="fashion-trust-strip" aria-label="Store Guarantees">
      <div className="container">
        <div className="fashion-trust-grid">
          {items.map((item) => (
            <div key={item.title} className="fashion-trust-item">
              <div className="fashion-trust-icon">{item.icon}</div>
              <div>
                <strong>{item.title}</strong>
                <span>{item.sub}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ==========================================================
   2. EXPLORE OUR COLLECTIONS (6-CARD GRID)
   ========================================================== */
export function CategoryCollections({
  activeCategory,
}: {
  activeCategory: string;
  onSelectCategory?: (cat: string) => void;
}) {
  const categories = useStoreCategories();

  return (
    <section className="fashion-collections-section" id="collections">
      <div className="container">
        <div className="fashion-section-heading-center">
          <div className="fashion-kicker-lines">
            <span className="line" />
            <span className="text">SHOP BY CATEGORY</span>
            <span className="line" />
          </div>
          <h2 className="fashion-section-title">Explore Our Collections</h2>
          <p className="fashion-section-sub">
            Find your perfect style in every category.
          </p>
        </div>

        <div className="fashion-collections-grid">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/collections?category=${encodeURIComponent(cat.slug || cat.id)}`}
              className={`fashion-collection-card ${
                activeCategory === cat.id || activeCategory === cat.slug ? "active" : ""
              }`}
            >
              <img src={cat.image || "/images/polo-street-editorial.jpeg"} alt={cat.name} />
              <div className="fashion-collection-overlay">
                <span className="fashion-collection-label">
                  {cat.name}
                  <Icon
                    name="arrow-right"
                    style={{ width: "14px", height: "14px" }}
                  />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ==========================================================
   3. NEW ARRIVALS ("FRESH STYLES. JUST IN!")
   ========================================================== */
export function NewArrivalsSection({
  onOpenQuote,
}: {
  onOpenQuote?: (productName?: string) => void;
}) {
  const products = useClothingProducts();
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const featured = products.slice(0, 4);

  return (
    <section className="fashion-new-arrivals-section" id="new-arrivals">
      <div className="container">
        <div className="fashion-new-arrivals-layout">
          <div className="fashion-new-arrivals-intro">
            <div className="fashion-kicker-inline">
              <span>NEW ARRIVALS</span>
              <span className="line" />
            </div>
            <h2>
              Fresh Styles.
              <br />
              Just In!
            </h2>
            <p>
              Be the first to own our latest collection crafted for comfort and
              style.
            </p>
            <Link href="/products?filter=new" className="btn-champagne">
              <span>Shop New Arrivals</span>
              <Icon name="arrow-right" style={{ width: "15px", height: "15px" }} />
            </Link>
          </div>

          <div className="fashion-products-4grid">
            {featured.map((product) => (
              <FashionProductCard
                key={product.id}
                product={product}
                onSelect={setQuickViewProduct}
              />
            ))}
          </div>
        </div>
      </div>

      {quickViewProduct && (
        <ProductQuickView
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
          onOpenQuote={onOpenQuote}
        />
      )}
    </section>
  );
}

/* ==========================================================
   4. LIMITED TIME OFFER BANNER (#111111)
   ========================================================== */
export function PromoBanner() {
  return (
    <section className="fashion-promo-section">
      <div className="container">
        <div className="fashion-promo-card">
          <div
            className="fashion-promo-bg"
            style={{
              backgroundImage: "url('/images/hackett-shirts-wood.jpeg')",
            }}
          />
          <div className="fashion-promo-overlay" />

          <div className="fashion-promo-content">
            <div className="fashion-promo-kicker">
              <span>LIMITED TIME OFFER</span>
              <span className="line" />
            </div>
            <h2 className="fashion-promo-title">
              UP TO <span>50% OFF</span>
            </h2>
            <p className="fashion-promo-sub">On Your Favorite Styles</p>
            <Link href="/products?filter=sale" className="btn-champagne">
              <span>Shop the Sale</span>
              <Icon name="arrow-right" style={{ width: "15px", height: "15px" }} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ==========================================================
   5. ABOUT & BESTSELLERS SPLIT ("OUR TOP PICKS")
   ========================================================== */
export function AboutAndBestsellers({
  onOpenQuote,
}: {
  onOpenQuote?: (productName?: string) => void;
}) {
  const products = useClothingProducts();
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const topPicks = products.slice(0, 3);

  return (
    <section className="fashion-about-bestsellers-section" id="about">
      <div className="container">
        <div className="fashion-split-grid">
          <div className="fashion-about-card">
            <div className="fashion-about-img-wrap">
              <img
                src="/images/polo-street-editorial.jpeg"
                alt="SHK Enterprises Clothing Collection"
                style={{ objectPosition: "top center" }}
              />
            </div>

            <div className="fashion-about-text">
              <div className="fashion-kicker-inline">
                <span>ABOUT SHK ENTERPRISES</span>
              </div>
              <h3>More Than Just a Clothing Brand</h3>
              <p>
                At <strong>SHK ENTERPRISES</strong>, we believe in expressing
                yourself through fashion. Our collection is crafted with premium
                quality, modern designs, and a passion for style.
              </p>
              <Link href="/about" className="btn-luxury-black">
                <span>Know More</span>
                <Icon name="arrow-right" style={{ width: "14px", height: "14px" }} />
              </Link>
            </div>
          </div>

          <div className="fashion-bestsellers-panel">
            <div className="fashion-bestsellers-header">
              <div>
                <div className="fashion-kicker-inline" style={{ marginBottom: "4px" }}>
                  <span>BESTSELLERS</span>
                </div>
                <h3>Our Top Picks</h3>
                <p>Loved by our customers, always.</p>
              </div>
              <Link href="/products?filter=bestsellers" className="fashion-view-all-btn">
                <span>View All</span>
                <Icon name="arrow-right" style={{ width: "13px", height: "13px" }} />
              </Link>
            </div>

            <div className="fashion-bestsellers-3grid">
              {topPicks.map((item) => (
                <div
                  key={item.id}
                  className="fashion-mini-pick"
                  onClick={() => setQuickViewProduct(item)}
                >
                  <img
                    src={item.image || "/images/polo-street-editorial.jpeg"}
                    alt={item.title}
                    style={{ objectPosition: "top center" }}
                  />
                  <span>{item.title}</span>
                  <strong>₹{item.price.toLocaleString("en-IN")}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {quickViewProduct && (
        <ProductQuickView
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
          onOpenQuote={onOpenQuote}
        />
      )}
    </section>
  );
}

/* ==========================================================
   6. SHOP FULL COLLECTION PREVIEW (PURE WHITE #FFFFFF, 4 CARDS + VIEW ALL)
   ========================================================== */
export function FashionCatalogSection({
  onOpenQuote,
}: {
  activeCategory?: string;
  onSelectCategory?: (cat: string) => void;
  externalSearch?: string;
  onOpenQuote?: (productName?: string) => void;
}) {
  const products = useClothingProducts();
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const fourCards = products.slice(3, 7).length === 4 ? products.slice(3, 7) : products.slice(0, 4);

  return (
    <section className="fashion-catalog-section" id="catalog">
      <div className="container">
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "16px",
            marginBottom: "28px",
          }}
        >
          <div>
            <div className="fashion-kicker-inline" style={{ marginBottom: "6px" }}>
              <span>CURATED WARDROBE</span>
              <span className="line" />
            </div>
            <h2 className="fashion-section-title">Shop Full Collection</h2>
          </div>

          <Link href="/products" className="fashion-view-all-btn" style={{ padding: "10px 22px", fontSize: "0.86rem" }}>
            <span>View All</span>
            <Icon name="arrow-right" style={{ width: "14px", height: "14px" }} />
          </Link>
        </div>

        <div className="fashion-products-4grid">
          {fourCards.map((product) => (
            <FashionProductCard
              key={product.id}
              product={product}
              onSelect={setQuickViewProduct}
            />
          ))}
        </div>
      </div>

      {quickViewProduct && (
        <ProductQuickView
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
          onOpenQuote={onOpenQuote}
        />
      )}
    </section>
  );
}

/* ==========================================================
   7. STAY IN STYLE NEWSLETTER BANNER (#111111)
   ========================================================== */
export function NewsletterBanner() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!cleaned || submitting) return;

    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleaned }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback({
          type: "err",
          text: data?.error || "Could not subscribe. Please check your email.",
        });
      } else {
        setFeedback({
          type: "ok",
          text: data?.message || "Subscribed!",
        });
        setEmail("");
      }
    } catch {
      setFeedback({
        type: "err",
        text: "Network error. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="fashion-newsletter-section">
      <div className="container">
        <div className="fashion-newsletter-card">
          <div className="fashion-newsletter-left">
            <div className="fashion-newsletter-icon">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </div>
            <div>
              <h3>Stay in Style</h3>
              <p>
                {feedback ? (
                  <span
                    style={{
                      color: feedback.type === "ok" ? "#E8C99F" : "#fca5a5",
                      fontWeight: 600,
                    }}
                  >
                    {feedback.text}
                  </span>
                ) : (
                  "Subscribe to our newsletter for exclusive offers and updates."
                )}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="fashion-newsletter-form">
            <input
              type="email"
              required
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-label="Email address"
            />
            <button type="submit" disabled={submitting}>
              <span>
                {submitting
                  ? "Saving..."
                  : feedback?.type === "ok"
                  ? "Subscribed"
                  : "Subscribe"}
              </span>
              <Icon name="arrow-right" style={{ width: "14px", height: "14px" }} />
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
