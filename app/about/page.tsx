import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { TopBar } from "@/components/TopBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { Icon } from "@/components/SvgSprite";

export const metadata: Metadata = {
  title: "About Us | SHK ENTERPRISES — Luxury Streetwear & Everyday Tailoring",
  description:
    "Discover the story behind SHK ENTERPRISES. Heavyweight combed cotton tees, brushed French terry hoodies, and timeless contemporary silhouettes.",
};

export default function AboutPage() {
  return (
    <>
      <TopBar />
      <Header />

      <main style={{ backgroundColor: "#FFFFFF", minHeight: "100vh" }}>
        <section className="fashion-page-hero">
          <div className="container" style={{ maxWidth: "1040px" }}>
            <div className="fashion-breadcrumb">
              <Link href="/">Home</Link>
              <span>/</span>
              <span className="current">About Us</span>
            </div>
            <div className="fashion-hero-kicker" style={{ marginBottom: "10px" }}>
              <span>THE STORY BEHIND SHK ENTERPRISES</span>
              <span className="fashion-hero-kicker-line" />
            </div>
            <h1 className="fashion-page-title">
              More Than Just a <span>Clothing Brand</span>
            </h1>
            <p className="fashion-page-subtitle">
              At SHK ENTERPRISES, we craft garments for self-expression—blending heavyweight architectural fabrics, timeless silhouettes, and effortless everyday comfort.
            </p>
          </div>
        </section>

        <section style={{ backgroundColor: "#F7F4EF", borderBottom: "1px solid rgba(17,17,17,0.08)", padding: "36px 0" }}>
          <div className="container">
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "24px", textAlign: "center" }}>
              <div>
                <div style={{ fontSize: "2.2rem", fontWeight: 800, color: "#111111" }}>240–440</div>
                <div style={{ fontSize: "0.85rem", color: "#5c5852", fontWeight: 600 }}>GSM Heavyweight Fabrics</div>
              </div>
              <div>
                <div style={{ fontSize: "2.2rem", fontWeight: 800, color: "#111111" }}>10,000+</div>
                <div style={{ fontSize: "0.85rem", color: "#5c5852", fontWeight: 600 }}>Wardrobes Styled</div>
              </div>
              <div>
                <div style={{ fontSize: "2.2rem", fontWeight: 800, color: "#111111" }}>7 Days</div>
                <div style={{ fontSize: "0.85rem", color: "#5c5852", fontWeight: 600 }}>Hassle-Free Size Exchanges</div>
              </div>
              <div>
                <div style={{ fontSize: "2.2rem", fontWeight: 800, color: "#111111" }}>100%</div>
                <div style={{ fontSize: "0.85rem", color: "#5c5852", fontWeight: 600 }}>Pre-Shrunk Combed Cotton</div>
              </div>
            </div>
          </div>
        </section>

        <section style={{ padding: "56px 0", backgroundColor: "#FFFFFF" }}>
          <div className="container" style={{ maxWidth: "1120px" }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(min(300px, 100%), 1fr))",
                gap: "42px",
                alignItems: "center",
                background: "#F7F4EF",
                borderRadius: "24px",
                padding: "clamp(24px, 4vw, 44px)",
                border: "1px solid rgba(17,17,17,0.08)",
              }}
            >
              <div>
                <div className="fashion-kicker-inline">
                  <span>OUR PHILOSOPHY</span>
                  <span className="line" />
                </div>
                <h2 style={{ fontSize: "clamp(1.7rem, 3vw, 2.3rem)", fontWeight: 800, color: "#111111", lineHeight: 1.18, marginBottom: "16px" }}>
                  Fashion Today. Confidence Forever.
                </h2>
                <p style={{ fontSize: "0.96rem", color: "#5c5852", lineHeight: 1.72, marginBottom: "16px" }}>
                  Every silhouette in the SHK ENTERPRISES lineup begins with fabric weight and drape. Rather than thin fast-fashion blanks that lose shape after a single wash, we mill custom 240 GSM ring-spun jersey, 260 GSM structured pique, and 420+ GSM French terry fleece.
                </p>
                <p style={{ fontSize: "0.96rem", color: "#5c5852", lineHeight: 1.72, marginBottom: "24px" }}>
                  Designed in India and built around a timeless Luxury Black, Warm Cream, and Champagne palette, every piece pairs effortlessly across seasons.
                </p>

                <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "28px" }}>
                  {[
                    "Pre-shrunk, enzyme-washed cotton that resists pilling and fading",
                    "Architectural drop-shoulder and tailored streetwear proportions",
                    "Express pan-India shipping free above ₹999 & 7-day easy returns",
                  ].map((item, idx) => (
                    <div key={idx} style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <span
                        style={{
                          width: "24px",
                          height: "24px",
                          borderRadius: "50%",
                          background: "#111111",
                          color: "#E8C99F",
                          display: "grid",
                          placeItems: "center",
                          flexShrink: 0,
                        }}
                      >
                        <Icon name="check" style={{ width: "13px", height: "13px" }} />
                      </span>
                      <span style={{ fontSize: "0.92rem", fontWeight: 600, color: "#111111" }}>
                        {item}
                      </span>
                    </div>
                  ))}
                </div>

                <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                  <Link href="/products" className="btn-champagne">
                    <span>Shop Collection</span>
                    <Icon name="arrow-right" style={{ width: "15px", height: "15px" }} />
                  </Link>
                  <Link href="/contact" className="btn-luxury-black">
                    Get in Touch
                  </Link>
                </div>
              </div>

              <div style={{ borderRadius: "18px", overflow: "hidden", aspectRatio: "4 / 4.5", background: "#111111" }}>
                <img
                  src="/images/polo-street-editorial.jpeg"
                  alt="SHK Enterprises Clothing Collection"
                  style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top center" }}
                />
              </div>
            </div>
          </div>
        </section>

        <section style={{ padding: "0 0 72px", backgroundColor: "#FFFFFF" }}>
          <div className="container" style={{ maxWidth: "1120px" }}>
            <div
              style={{
                background: "#111111",
                borderRadius: "24px",
                padding: "clamp(32px, 5vw, 56px)",
                color: "#FFFFFF",
                textAlign: "center",
              }}
            >
              <span style={{ fontSize: "0.75rem", letterSpacing: "0.18em", color: "#E8C99F", fontWeight: 700, textTransform: "uppercase" }}>
                STYLE BEYOND LIMITS
              </span>
              <h2 style={{ fontSize: "clamp(1.75rem, 3.2vw, 2.5rem)", fontWeight: 800, color: "#FFFFFF", margin: "10px 0 12px" }}>
                Ready to Elevate Your Everyday Wardrobe?
              </h2>
              <p style={{ color: "rgba(255,255,255,0.72)", maxWidth: "560px", margin: "0 auto 24px", fontSize: "0.95rem" }}>
                Explore our newest drop of graphic tees, essential black hoodies, indigo denim jackets, and utility trousers.
              </p>
              <Link href="/collections" className="btn-champagne">
                <span>Explore Collections</span>
                <Icon name="arrow-right" style={{ width: "15px", height: "15px" }} />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <WhatsAppFloat />
    </>
  );
}
