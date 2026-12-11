"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Icon } from "./SvgSprite";

export interface HeroSlide {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  ctaText?: string;
  ctaLink?: string;
  image?: string;
  status?: string;
  order?: number;
}

interface HeroProps {
  onOpenQuote?: (productName?: string) => void;
  badge?: string;
  headline?: string;
  subtitle?: string;
  slides?: HeroSlide[];
}

export function Hero({ badge, headline, subtitle, slides }: HeroProps) {
  const activeSlides =
    slides && slides.length > 0
      ? slides
        .filter((s) => s.status === "Active")
        .sort((a, b) => (a.order || 0) - (b.order || 0))
      : [];

  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);

  useEffect(() => {
    if (activeSlides.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentSlideIndex((prev) => (prev + 1) % activeSlides.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [activeSlides.length]);

  const safeIndex =
    activeSlides.length > 0 ? currentSlideIndex % activeSlides.length : 0;
  const currentSlide = activeSlides.length > 0 ? activeSlides[safeIndex] : null;
  const currentBadge = currentSlide ? currentSlide.badge : badge || "SHK ENTERPRISES";
  const currentHeadline = currentSlide ? currentSlide.title : headline || "Wear Your Attitude";
  const currentSubtitle =
    currentSlide
      ? currentSlide.subtitle
      : subtitle || "Upgrade your wardrobe with the latest trends and unmatched quality.";
  const currentCtaText = currentSlide?.ctaText || "Shop Now";
  const currentCtaLink = currentSlide?.ctaLink || "#new-arrivals";
  const bgImage = currentSlide ? currentSlide.image || "" : "/images/hero-image.png";

  const scrollToNext = () => {
    const el = document.getElementById("collections") || document.getElementById("new-arrivals");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="fashion-hero" id="home">
      <div className="fashion-hero-media">
        {bgImage && (
          <img
            src={bgImage}
            alt="SHK Enterprises Luxury Fashion"
            className="fashion-hero-img"
          />
        )}
        <div className="fashion-hero-overlay" />
        <div className="fashion-hero-script-mobile">
          <div className="fashion-hero-script">
            <span>Style</span>
            <span>Beyond</span>
            <span>Limits</span>
            <svg width="110" height="14" viewBox="0 0 130 16" fill="none" style={{ marginTop: "4px" }}>
              <path d="M6 12C38 4 86 3 124 8" stroke="#E8C99F" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
        </div>
      </div>

      <div className="container fashion-hero-container">
        <div className="fashion-hero-grid">
          <div className="fashion-hero-copy">
            <div className="fashion-hero-kicker">
              <span>{currentBadge}</span>
              <span className="fashion-hero-kicker-line" />
            </div>

            <h1 className="fashion-hero-title">
              {(() => {
                const parts = currentHeadline.trim().split(/\s+/);
                if (parts.length > 1) {
                  const lastWord = parts.pop();
                  return (
                    <>
                      {parts.join(" ")}
                      <span className="fashion-hero-title-accent">{lastWord}</span>
                    </>
                  );
                }
                return currentHeadline;
              })()}
            </h1>

            <p className="fashion-hero-subhead">
              Premium Fashion. Timeless Style.
            </p>

            <p className="fashion-hero-desc">{currentSubtitle}</p>

            <div className="fashion-hero-actions">
              <Link href={currentCtaLink} className="btn-champagne">
                <span>{currentCtaText}</span>
                <Icon name="arrow-right" style={{ width: "16px", height: "16px" }} />
              </Link>
            </div>

            {activeSlides.length > 1 && (
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "18px" }}>
                {activeSlides.map((sl, idx) => (
                  <button
                    key={sl.id}
                    type="button"
                    onClick={() => setCurrentSlideIndex(idx)}
                    aria-label={`View slide ${idx + 1}`}
                    style={{
                      width: safeIndex === idx ? "24px" : "8px",
                      height: "8px",
                      borderRadius: "999px",
                      border: "none",
                      background: safeIndex === idx ? "#E8C99F" : "rgba(255,255,255,0.4)",
                      cursor: "pointer",
                      transition: "all 0.25s ease",
                      padding: 0,
                    }}
                  />
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={scrollToNext}
              className="fashion-scroll-cue"
              style={{ background: "none", border: "none", padding: 0 }}
            >
            </button>
          </div>

          <div className="fashion-hero-script-wrap">
            <div className="fashion-hero-script">
              <span>Style</span>
              <span>Beyond</span>
              <span>Limits</span>
              <svg
                width="130"
                height="16"
                viewBox="0 0 130 16"
                fill="none"
                style={{ marginTop: "4px" }}
              >
                <path
                  d="M6 12C38 4 86 3 124 8"
                  stroke="#E8C99F"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
