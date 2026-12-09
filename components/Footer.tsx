"use client";

import React from "react";
import Link from "next/link";
import { Icon } from "./SvgSprite";

interface FooterProps {
  onSelectCategory?: (category: string) => void;
}

export function Footer({ onSelectCategory }: FooterProps) {
  const currentYear = new Date().getFullYear();

  const handleCategoryLink = (cat: string) => {
    if (onSelectCategory) {
      onSelectCategory(cat);
    }
  };

  return (
    <footer className="footer fashion-footer">
      <div className="container">
        <div className="footer-grid fashion-footer-grid">
          <div className="footer-brand">
            <Link href="/" className="fashion-logo-stack" style={{ display: "inline-flex", marginBottom: "14px" }}>
              <span className="fashion-logo-main" style={{ fontSize: "1.8rem" }}>SHK</span>
              <span className="fashion-logo-sub" style={{ fontSize: "0.72rem", letterSpacing: "0.22em" }}>ENTERPRISES</span>
            </Link>
            <p style={{ color: "#E8C99F", fontWeight: 500, fontSize: "0.9rem", marginTop: "6px" }}>
              Fashion Today. Confidence Forever.
            </p>
            <p style={{ color: "rgba(255,255,255,0.58)", fontSize: "0.84rem", marginTop: "10px", lineHeight: 1.6 }}>
              Elevated contemporary streetwear &amp; timeless everyday silhouettes crafted in heavyweight fabrics.
            </p>
          </div>

          <div>
            <h4 className="footer-title">Quick Links</h4>
            <ul className="footer-links">
              <li>
                <Link href="/">Home</Link>
              </li>
              <li>
                <Link href="/products" onClick={() => handleCategoryLink("all")}>
                  Shop
                </Link>
              </li>
              <li>
                <Link href="/collections">Collections</Link>
              </li>
              <li>
                <Link href="/about">About Us</Link>
              </li>
              <li>
                <Link href="/contact">Contact Us</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="footer-title">Customer Care</h4>
            <ul className="footer-links">
              <li>
                <Link href="/contact">FAQs</Link>
              </li>
              <li>
                <Link href="/track-order">Shipping Policy</Link>
              </li>
              <li>
                <Link href="/contact">Returns &amp; Refunds</Link>
              </li>
              <li>
                <Link href="/about">Privacy Policy</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="footer-title">Follow Us</h4>
            <div style={{ display: "flex", gap: "12px", marginBottom: "22px" }}>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="fashion-social-btn"
                aria-label="Instagram"
              >
                <Icon name="instagram" style={{ width: "16px", height: "16px" }} />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                className="fashion-social-btn"
                aria-label="YouTube"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
                  <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" />
                </svg>
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className="fashion-social-btn"
                aria-label="Facebook"
              >
                <Icon name="facebook" style={{ width: "16px", height: "16px" }} />
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                className="fashion-social-btn"
                aria-label="X"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
            </div>
          </div>

          <div>
            <h4 className="footer-title">Secure Payments</h4>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
              <span className="fashion-pay-pill">VISA</span>
              <span className="fashion-pay-pill" aria-label="Mastercard">
                <span style={{ display: "inline-flex", alignItems: "center" }}>
                  <span style={{ width: "12px", height: "12px", borderRadius: "50%", background: "#EB001B", display: "inline-block" }} />
                  <span style={{ width: "12px", height: "12px", borderRadius: "50%", background: "#F79E1B", display: "inline-block", marginLeft: "-5px", opacity: 0.9 }} />
                </span>
              </span>
              <span className="fashion-pay-pill">UPI</span>
              <span className="fashion-pay-pill">RuPay</span>
            </div>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container">
          <div>
            &copy; {currentYear} SHK ENTERPRISES. All Rights Reserved.
          </div>
          <div>
            Made with <span style={{ color: "#e11d48" }}>&hearts;</span> in India
          </div>
        </div>
      </div>
    </footer>
  );
}
