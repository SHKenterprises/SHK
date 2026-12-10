"use client";

import React from "react";
import Link from "next/link";
import { TopBar } from "@/components/TopBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { Icon } from "@/components/SvgSprite";

const FAQS = [
  {
    q: "How long does shipping take?",
    a: "Orders are dispatched within 24 hours and delivered across India in 2–5 business days. Shipping is free on all orders above ₹999.",
  },
  {
    q: "What is your return & size exchange policy?",
    a: "We offer effortless 7-day returns and free size exchanges on all unworn garments with original tags intact.",
  },
  {
    q: "How do I choose the right oversized fit?",
    a: "Our oversized tees and hoodies already feature a relaxed drop-shoulder cut. Order your true size for the intended drape, or size down one size for a closer regular fit.",
  },
];

export default function ContactPage() {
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
              <span className="current">Contact Us</span>
            </div>
            <div className="fashion-hero-kicker" style={{ marginBottom: "10px" }}>
              <span>24/7 CLIENT CARE &amp; STYLING DESK</span>
              <span className="fashion-hero-kicker-line" />
            </div>
            <h1 className="fashion-page-title">
              Get in <span>Touch</span>
            </h1>
            <p className="fashion-page-subtitle">
              Questions about sizing, order tracking, returns, or styling? Reach our team directly via phone, WhatsApp, or email.
            </p>
          </div>
        </section>

        <section style={{ padding: "48px 0 84px", backgroundColor: "#FFFFFF" }}>
          <div className="container">
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                gap: "18px",
                marginBottom: "40px",
              }}
            >
              <div style={{ background: "#F7F4EF", padding: "26px", borderRadius: "20px", border: "1px solid rgba(17,17,17,0.08)" }}>
                <div style={{ width: "44px", height: "44px", borderRadius: "12px", background: "#111111", color: "#E8C99F", display: "grid", placeItems: "center", marginBottom: "14px" }}>
                  <Icon name="phone" style={{ width: "18px", height: "18px" }} />
                </div>
                <h3 style={{ fontSize: "1.05rem", fontWeight: 800, color: "#111111", marginBottom: "4px" }}>Call &amp; WhatsApp</h3>
                <p style={{ fontSize: "0.85rem", color: "#5c5852", marginBottom: "10px" }}>Quick sizing &amp; order support.</p>
                <a href="tel:+919876543210" style={{ display: "block", fontWeight: 700, color: "#111111" }}>+91 98765 43210</a>
                <a href="https://wa.me/919876543210" target="_blank" rel="noopener noreferrer" style={{ fontSize: "0.82rem", fontWeight: 700, color: "#059669", marginTop: "6px", display: "inline-block" }}>
                  Chat on WhatsApp &rarr;
                </a>
              </div>

              <div style={{ background: "#F7F4EF", padding: "26px", borderRadius: "20px", border: "1px solid rgba(17,17,17,0.08)" }}>
                <div style={{ width: "44px", height: "44px", borderRadius: "12px", background: "#111111", color: "#E8C99F", display: "grid", placeItems: "center", marginBottom: "14px" }}>
                  <Icon name="mail" style={{ width: "18px", height: "18px" }} />
                </div>
                <h3 style={{ fontSize: "1.05rem", fontWeight: 800, color: "#111111", marginBottom: "4px" }}>Client Care Email</h3>
                <p style={{ fontSize: "0.85rem", color: "#5c5852", marginBottom: "10px" }}>Returns, exchanges &amp; press.</p>
                <a href="mailto:care@shkenterprises.in" style={{ display: "block", fontWeight: 700, color: "#111111" }}>care@shkenterprises.in</a>
                <span style={{ fontSize: "0.78rem", color: "#5c5852", marginTop: "6px", display: "block" }}>Replies within 2 hours</span>
              </div>

              <div style={{ background: "#F7F4EF", padding: "26px", borderRadius: "20px", border: "1px solid rgba(17,17,17,0.08)" }}>
                <div style={{ width: "44px", height: "44px", borderRadius: "12px", background: "#111111", color: "#E8C99F", display: "grid", placeItems: "center", marginBottom: "14px" }}>
                  <Icon name="map-pin" style={{ width: "18px", height: "18px" }} />
                </div>
                <h3 style={{ fontSize: "1.05rem", fontWeight: 800, color: "#111111", marginBottom: "4px" }}>Flagship Studio</h3>
                <p style={{ fontSize: "0.85rem", color: "#5c5852", lineHeight: 1.5 }}>
                  SHK Apparel Studio, Fashion District, New Delhi, India.
                </p>
                <span style={{ fontSize: "0.78rem", color: "#5c5852", marginTop: "6px", display: "block" }}>Mon – Sun: 10 AM – 8 PM</span>
              </div>

              <div style={{ background: "#F7F4EF", padding: "26px", borderRadius: "20px", border: "1px solid rgba(17,17,17,0.08)" }}>
                <div style={{ width: "44px", height: "44px", borderRadius: "12px", background: "#111111", color: "#E8C99F", display: "grid", placeItems: "center", marginBottom: "14px" }}>
                  <Icon name="truck" style={{ width: "18px", height: "18px" }} />
                </div>
                <h3 style={{ fontSize: "1.05rem", fontWeight: 800, color: "#111111", marginBottom: "4px" }}>Track Shipment</h3>
                <p style={{ fontSize: "0.85rem", color: "#5c5852", marginBottom: "10px" }}>Live delivery &amp; dispatch status.</p>
                {/* <Link href="/track-order" style={{ fontWeight: 700, color: "#111111", textDecoration: "underline" }}>
                  Open Order Tracker &rarr;
                </Link> */}
              </div>
            </div>

            <div style={{ background: "#111111", color: "#FFFFFF", borderRadius: "24px", padding: "clamp(28px, 4vw, 44px)" }}>
              <span style={{ fontSize: "0.72rem", letterSpacing: "0.18em", color: "#E8C99F", fontWeight: 700, textTransform: "uppercase" }}>
                CLIENT CARE FAQ
              </span>
              <h2 style={{ fontSize: "1.6rem", fontWeight: 800, color: "#FFFFFF", margin: "8px 0 22px" }}>
                Frequently Asked Questions
              </h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(260px, 100%), 1fr))", gap: "20px" }}>
                {FAQS.map((item) => (
                  <div key={item.q} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "16px", padding: "20px" }}>
                    <strong style={{ display: "block", fontSize: "0.96rem", color: "#E8C99F", marginBottom: "8px" }}>
                      {item.q}
                    </strong>
                    <p style={{ fontSize: "0.86rem", color: "rgba(255,255,255,0.75)", lineHeight: 1.6, margin: 0 }}>
                      {item.a}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <WhatsAppFloat />
    </>
  );
}
