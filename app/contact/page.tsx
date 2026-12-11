"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { TopBar } from "@/components/TopBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { Icon } from "@/components/SvgSprite";
import { useAuth } from "@/context/AuthContext";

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

const ISSUE_CATEGORIES = [
  "Order & Delivery Issue",
  "Size & Exchange",
  "Damaged / Wrong Item",
  "Payment & Refund",
  "Product Inquiry",
  "Other",
];

export default function ContactPage() {
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [category, setCategory] = useState("Order & Delivery Issue");
  const [orderNumber, setOrderNumber] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedTicket, setSubmittedTicket] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setName((prev) => prev || user.name || "");
    setEmail((prev) => prev || user.email || "");
    setPhone((prev) => prev || user.phone || "");
  }, [user]);

  const handleIssueSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmittedTicket(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/contact-issues", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          category,
          orderNumber,
          subject,
          message,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || "Could not submit your issue. Please try again.");
      } else {
        setSubmittedTicket(data?.issue?.ticket_number || "TKT-SUBMITTED");
        setSubject("");
        setMessage("");
        setOrderNumber("");
      }
    } catch {
      setError("Network error while submitting your issue.");
    } finally {
      setSubmitting(false);
    }
  };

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
              Questions about sizing, order tracking, returns, or an order issue? Report your issue below or reach our client care team directly.
            </p>
          </div>
        </section>

        <section style={{ padding: "48px 0 84px", backgroundColor: "#FFFFFF" }}>
          <div className="container">
            {/* Submit an Issue Form + Support Cards */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(min(300px, 100%), 1fr))",
                gap: "24px",
                marginBottom: "40px",
                alignItems: "start",
              }}
            >
              {/* Issue Submission Form */}
              <div
                style={{
                  background: "#F7F4EF",
                  padding: "clamp(22px, 3vw, 32px)",
                  borderRadius: "22px",
                  border: "1px solid rgba(17,17,17,0.08)",
                }}
              >
                <span
                  style={{
                    fontSize: "0.72rem",
                    fontWeight: 800,
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                    color: "#8a6d43",
                  }}
                >
                  CLIENT SUPPORT FORM
                </span>
                <h2 style={{ fontSize: "1.35rem", fontWeight: 800, color: "#111111", margin: "6px 0 6px" }}>
                  Report an Issue or Question
                </h2>
                <p style={{ fontSize: "0.86rem", color: "#5c5852", margin: "0 0 18px" }}>
                  Submit your concern and our SHK support team will review and resolve it quickly.
                </p>

                {error && (
                  <div
                    style={{
                      background: "#fef2f2",
                      border: "1px solid #fecaca",
                      color: "#b91c1c",
                      padding: "10px 14px",
                      borderRadius: "10px",
                      fontSize: "0.84rem",
                      fontWeight: 600,
                      marginBottom: "14px",
                    }}
                  >
                    {error}
                  </div>
                )}

                {submittedTicket && (
                  <div
                    style={{
                      background: "#ecfdf5",
                      border: "1px solid #a7f3d0",
                      color: "#065f46",
                      padding: "12px 14px",
                      borderRadius: "10px",
                      fontSize: "0.86rem",
                      fontWeight: 600,
                      marginBottom: "14px",
                    }}
                  >
                    Issue submitted successfully! Reference Ticket:{" "}
                    <strong>{submittedTicket}</strong>
                  </div>
                )}

                <form onSubmit={handleIssueSubmit} style={{ display: "flex", flexDirection: "column", gap: "13px" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(180px, 100%), 1fr))", gap: "12px" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, marginBottom: "5px" }}>
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Rohan Mehta"
                        style={{
                          width: "100%",
                          padding: "10px 12px",
                          borderRadius: "10px",
                          border: "1px solid rgba(17,17,17,0.16)",
                          background: "#FFFFFF",
                          boxSizing: "border-box",
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, marginBottom: "5px" }}>
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        style={{
                          width: "100%",
                          padding: "10px 12px",
                          borderRadius: "10px",
                          border: "1px solid rgba(17,17,17,0.16)",
                          background: "#FFFFFF",
                          boxSizing: "border-box",
                        }}
                      />
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(180px, 100%), 1fr))", gap: "12px" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, marginBottom: "5px" }}>
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        style={{
                          width: "100%",
                          padding: "10px 12px",
                          borderRadius: "10px",
                          border: "1px solid rgba(17,17,17,0.16)",
                          background: "#FFFFFF",
                          boxSizing: "border-box",
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, marginBottom: "5px" }}>
                        Issue Category *
                      </label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        style={{
                          width: "100%",
                          padding: "10px 12px",
                          borderRadius: "10px",
                          border: "1px solid rgba(17,17,17,0.16)",
                          background: "#FFFFFF",
                          color: "#111111",
                          fontWeight: 600,
                          boxSizing: "border-box",
                        }}
                      >
                        {ISSUE_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(180px, 100%), 1fr))", gap: "12px" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, marginBottom: "5px" }}>
                        Subject *
                      </label>
                      <input
                        type="text"
                        required
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="e.g. Need size exchange for Oxford shirt"
                        style={{
                          width: "100%",
                          padding: "10px 12px",
                          borderRadius: "10px",
                          border: "1px solid rgba(17,17,17,0.16)",
                          background: "#FFFFFF",
                          boxSizing: "border-box",
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, marginBottom: "5px" }}>
                        Order ID (Optional)
                      </label>
                      <input
                        type="text"
                        value={orderNumber}
                        onChange={(e) => setOrderNumber(e.target.value)}
                        placeholder="SHK-123456"
                        style={{
                          width: "100%",
                          padding: "10px 12px",
                          borderRadius: "10px",
                          border: "1px solid rgba(17,17,17,0.16)",
                          background: "#FFFFFF",
                          boxSizing: "border-box",
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, marginBottom: "5px" }}>
                      Describe Your Issue *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Please share details so we can help you right away..."
                      style={{
                        width: "100%",
                        padding: "10px 12px",
                        borderRadius: "10px",
                        border: "1px solid rgba(17,17,17,0.16)",
                        background: "#FFFFFF",
                        boxSizing: "border-box",
                        fontFamily: "inherit",
                      }}
                    />
                  </div>

                  <div>
                    <button type="submit" disabled={submitting} className="btn-champagne" style={{ width: "100%", padding: "12px 20px" }}>
                      <span>{submitting ? "Submitting Issue..." : "Submit Issue"}</span>
                      <Icon name="arrow-right" style={{ width: "15px", height: "15px" }} />
                    </button>
                  </div>
                </form>
              </div>

              {/* Support Channel Cards */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: "16px",
                }}
              >
                <div style={{ background: "#F7F4EF", padding: "24px", borderRadius: "20px", border: "1px solid rgba(17,17,17,0.08)" }}>
                  <div style={{ width: "42px", height: "42px", borderRadius: "12px", background: "#111111", color: "#E8C99F", display: "grid", placeItems: "center", marginBottom: "12px" }}>
                    <Icon name="phone" style={{ width: "18px", height: "18px" }} />
                  </div>
                  <h3 style={{ fontSize: "1.02rem", fontWeight: 800, color: "#111111", marginBottom: "4px" }}>Call &amp; WhatsApp</h3>
                  <p style={{ fontSize: "0.84rem", color: "#5c5852", marginBottom: "10px" }}>Quick sizing &amp; order support.</p>
                  <a href="tel:+919876543210" style={{ display: "block", fontWeight: 700, color: "#111111" }}>+91 98765 43210</a>
                  <a href="https://wa.me/919876543210" target="_blank" rel="noopener noreferrer" style={{ fontSize: "0.82rem", fontWeight: 700, color: "#059669", marginTop: "6px", display: "inline-block" }}>
                    Chat on WhatsApp &rarr;
                  </a>
                </div>

                <div style={{ background: "#F7F4EF", padding: "24px", borderRadius: "20px", border: "1px solid rgba(17,17,17,0.08)" }}>
                  <div style={{ width: "42px", height: "42px", borderRadius: "12px", background: "#111111", color: "#E8C99F", display: "grid", placeItems: "center", marginBottom: "12px" }}>
                    <Icon name="mail" style={{ width: "18px", height: "18px" }} />
                  </div>
                  <h3 style={{ fontSize: "1.02rem", fontWeight: 800, color: "#111111", marginBottom: "4px" }}>Client Care Email</h3>
                  <p style={{ fontSize: "0.84rem", color: "#5c5852", marginBottom: "10px" }}>Returns, exchanges &amp; press.</p>
                  <a href="mailto:care@shkenterprises.in" style={{ display: "block", fontWeight: 700, color: "#111111" }}>care@shkenterprises.in</a>
                  <span style={{ fontSize: "0.78rem", color: "#5c5852", marginTop: "6px", display: "block" }}>Replies within 2 hours</span>
                </div>

                <div style={{ background: "#F7F4EF", padding: "24px", borderRadius: "20px", border: "1px solid rgba(17,17,17,0.08)" }}>
                  <div style={{ width: "42px", height: "42px", borderRadius: "12px", background: "#111111", color: "#E8C99F", display: "grid", placeItems: "center", marginBottom: "12px" }}>
                    <Icon name="map-pin" style={{ width: "18px", height: "18px" }} />
                  </div>
                  <h3 style={{ fontSize: "1.02rem", fontWeight: 800, color: "#111111", marginBottom: "4px" }}>Flagship Studio</h3>
                  <p style={{ fontSize: "0.84rem", color: "#5c5852", lineHeight: 1.5 }}>
                    SHK Apparel Studio, Fashion District, New Delhi, India.
                  </p>
                  <span style={{ fontSize: "0.78rem", color: "#5c5852", marginTop: "6px", display: "block" }}>Mon – Sun: 10 AM – 8 PM</span>
                </div>

                <div style={{ background: "#F7F4EF", padding: "24px", borderRadius: "20px", border: "1px solid rgba(17,17,17,0.08)" }}>
                  <div style={{ width: "42px", height: "42px", borderRadius: "12px", background: "#111111", color: "#E8C99F", display: "grid", placeItems: "center", marginBottom: "12px" }}>
                    <Icon name="truck" style={{ width: "18px", height: "18px" }} />
                  </div>
                  <h3 style={{ fontSize: "1.02rem", fontWeight: 800, color: "#111111", marginBottom: "4px" }}>Track Shipment</h3>
                  <p style={{ fontSize: "0.84rem", color: "#5c5852", marginBottom: "10px" }}>Live delivery &amp; dispatch status.</p>
                  <Link href="/track-order" style={{ fontWeight: 700, color: "#111111", textDecoration: "underline", fontSize: "0.86rem" }}>
                    Open Order Tracker &rarr;
                  </Link>
                </div>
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
