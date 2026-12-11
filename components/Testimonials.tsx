"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import { Icon } from "./SvgSprite";

interface Review {
  id?: string;
  stars: number;
  badge: string;
  quote: string;
  initials: string;
  avatarBg: string;
  name: string;
  role: string;
  location: string;
}

const DEFAULT_REVIEWS: Review[] = [
  {
    id: "client-1",
    stars: 5,
    badge: "Hackett White Oxford Shirt",
    quote:
      "Amazing quality and super stylish! The combed cotton weave feels crisp and holds its structure after multiple washes. SHK never disappoints.",
    initials: "RM",
    avatarBg: "linear-gradient(135deg, #27272a, #111111)",
    name: "Rohan Mehta",
    role: "Verified Buyer",
    location: "Mumbai, Maharashtra",
  },
  {
    id: "client-2",
    stars: 5,
    badge: "Polo Sea Green Linen Shirt",
    quote:
      "Best men's shirt collection in my wardrobe right now. Breathable textured linen, luxury champagne packaging, and a razor-sharp fit.",
    initials: "SP",
    avatarBg: "linear-gradient(135deg, #b8915c, #8a693d)",
    name: "Sneha Patil",
    role: "Verified Buyer",
    location: "Pune, Maharashtra",
  },
  {
    id: "client-3",
    stars: 5,
    badge: "Calvin Klein Corduroy Shirt",
    quote:
      "Trendy colors and great service. The fine-wale corduroy shirt is insanely soft and looks effortless both casually and dressed up.",
    initials: "AS",
    avatarBg: "linear-gradient(135deg, #3f3f46, #18181b)",
    name: "Aman Sharma",
    role: "Verified Buyer",
    location: "New Delhi",
  },
  {
    id: "client-4",
    stars: 5,
    badge: "Hackett Heritage Oxford",
    quote:
      "Ordered three colorways from the Heritage Oxford collection. Button-down collar roll and stitching feel genuinely bespoke.",
    initials: "KM",
    avatarBg: "linear-gradient(135deg, #1f2937, #111111)",
    name: "Kabir Malhotra",
    role: "Verified Buyer",
    location: "Bengaluru, Karnataka",
  },
  {
    id: "client-5",
    stars: 5,
    badge: "Polo Slim Fit Linen",
    quote:
      "Fabric weight and drape are unreal for the price. Easy 7-day size exchange gave me complete confidence ordering online.",
    initials: "AK",
    avatarBg: "linear-gradient(135deg, #786348, #4d3f2c)",
    name: "Ananya Kapoor",
    role: "Verified Buyer",
    location: "Chandigarh",
  },
  {
    id: "client-6",
    stars: 5,
    badge: "Polo Classic Washed Shirt",
    quote:
      "Garment-washed cotton feels super soft and comfortable all day. Fast delivery and neat packaging.",
    initials: "VR",
    avatarBg: "linear-gradient(135deg, #292524, #111111)",
    name: "Vikram Rathore",
    role: "Verified Buyer",
    location: "Jaipur, Rajasthan",
  },
];

export function Testimonials() {
  const [reviews, setReviews] = useState<Review[]>(DEFAULT_REVIEWS);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = useState(false);
  const animRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const scrollPosRef = useRef<number>(0);
  const isInteractingRef = useRef<boolean>(false);

  const loadTestimonials = useCallback(async () => {
    try {
      const res = await fetch("/api/testimonials", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data?.testimonials)) {
        setReviews(data.testimonials);
      }
    } catch {}
  }, []);

  useEffect(() => {
    loadTestimonials();

    const handleRefresh = () => loadTestimonials();
    window.addEventListener("shk_testimonials_updated", handleRefresh);
    window.addEventListener("focus", handleRefresh);
    return () => {
      window.removeEventListener("shk_testimonials_updated", handleRefresh);
      window.removeEventListener("focus", handleRefresh);
    };
  }, [loadTestimonials]);

  const displayReviews =
    reviews.length >= 2 ? [...reviews, ...reviews] : reviews;

  // Smooth automatic infinite horizontal slider
  useEffect(() => {
    if (reviews.length < 2) return;
    const container = scrollRef.current;
    if (!container) return;

    scrollPosRef.current = container.scrollLeft;
    const speed = 0.048;

    const step = (time: number) => {
      if (!lastTimeRef.current) lastTimeRef.current = time;
      const delta = Math.min(time - lastTimeRef.current, 64);
      lastTimeRef.current = time;

      if (!isPaused && !isInteractingRef.current && container) {
        scrollPosRef.current += delta * speed;

        const halfWidth = container.scrollWidth / 2;
        if (halfWidth > 0 && scrollPosRef.current >= halfWidth) {
          scrollPosRef.current -= halfWidth;
          container.scrollLeft = scrollPosRef.current;
        } else {
          container.scrollLeft = scrollPosRef.current;
        }
      } else if (container) {
        scrollPosRef.current = container.scrollLeft;
      }

      animRef.current = requestAnimationFrame(step);
    };

    animRef.current = requestAnimationFrame(step);

    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [isPaused, reviews.length]);

  const handleScroll = useCallback(() => {
    if (scrollRef.current && reviews.length >= 2) {
      const container = scrollRef.current;
      const halfWidth = container.scrollWidth / 2;
      if (halfWidth > 0) {
        if (container.scrollLeft >= halfWidth * 1.8) {
          container.scrollLeft -= halfWidth;
        } else if (container.scrollLeft <= 5) {
          container.scrollLeft += halfWidth;
        }
      }
      scrollPosRef.current = container.scrollLeft;
    }
  }, [reviews.length]);

  if (reviews.length === 0) return null;

  return (
    <section className="section reviews-section fashion-reviews-section" id="reviews">
      <div className="container">
        <div className="fashion-section-heading-center">
          <div className="fashion-kicker-lines">
            <span className="line" />
            <span className="text">OUR CUSTOMERS LOVE US</span>
            <span className="line" />
          </div>
          <h2 className="fashion-section-title">What Our Customers Say</h2>
        </div>

        <div className="reviews-carousel-container">
          <div
            ref={scrollRef}
            onScroll={handleScroll}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onTouchStart={() => {
              isInteractingRef.current = true;
              setIsPaused(true);
            }}
            onTouchEnd={() => {
              isInteractingRef.current = false;
              setTimeout(() => setIsPaused(false), 2000);
            }}
            className="reviews-carousel-track"
            role="region"
            aria-label="Customer testimonials automatic slider"
          >
            {displayReviews.map((rev, idx) => (
              <div key={`${rev.id || idx}-${idx}`} className="review-card fashion-review-card">
                <div className="fashion-review-row">
                  <div
                    className="reviewer-avatar fashion-reviewer-avatar"
                    style={{ background: rev.avatarBg }}
                  >
                    {rev.initials}
                  </div>
                  <div className="fashion-review-body">
                    <span
                      style={{
                        display: "inline-block",
                        width: "fit-content",
                        fontSize: "0.7rem",
                        fontWeight: 700,
                        letterSpacing: "0.04em",
                        textTransform: "uppercase",
                        padding: "3px 10px",
                        borderRadius: "999px",
                        background: "#F7F4EF",
                        color: "#5c5852",
                        border: "1px solid rgba(17,17,17,0.08)",
                      }}
                    >
                      {rev.badge}
                    </span>
                    <p className="review-quote fashion-review-quote">
                      &ldquo;{rev.quote}&rdquo;
                    </p>
                  </div>
                </div>

                <div className="fashion-review-footer">
                  <div>
                    <strong className="fashion-reviewer-name">{rev.name}</strong>
                    <span className="fashion-reviewer-meta">
                      {rev.role}{rev.location ? ` • ${rev.location}` : ""}
                    </span>
                  </div>
                  <div className="stars-row fashion-stars">
                    {Array.from({ length: rev.stars }).map((_, sidx) => (
                      <Icon key={sidx} name="star" />
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
