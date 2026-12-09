"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import { Icon } from "./SvgSprite";

interface Review {
  stars: number;
  badge: string;
  quote: string;
  initials: string;
  avatarBg: string;
  name: string;
  role: string;
  location: string;
}

const REVIEWS: Review[] = [
  {
    stars: 5,
    badge: "SHK Graphic T-Shirt",
    quote:
      "Amazing quality and super stylish! The 240 GSM fabric feels substantial and holds its shape after multiple washes. SHK never disappoints.",
    initials: "RM",
    avatarBg: "linear-gradient(135deg, #27272a, #111111)",
    name: "Rohan Mehta",
    role: "Verified Buyer",
    location: "Mumbai, Maharashtra",
  },
  {
    stars: 5,
    badge: "Women's Pure White Tee",
    quote:
      "Best fashion brand in my wardrobe right now. Crisp stitching, luxury champagne packaging, and an effortless oversized drape. Highly recommended!",
    initials: "SP",
    avatarBg: "linear-gradient(135deg, #b8915c, #8a693d)",
    name: "Sneha Patil",
    role: "Verified Buyer",
    location: "Pune, Maharashtra",
  },
  {
    stars: 5,
    badge: "Essential Hoodie",
    quote:
      "Trendy designs and great service. The Essential Black Hoodie is insanely soft inside with zero lint. Fast pan-India delivery too.",
    initials: "AS",
    avatarBg: "linear-gradient(135deg, #3f3f46, #18181b)",
    name: "Aman Sharma",
    role: "Verified Buyer",
    location: "New Delhi",
  },
  {
    stars: 5,
    badge: "Denim Jacket",
    quote:
      "The 13.5 oz denim jacket fits like a bespoke piece. Heavy brushed brass buttons and reinforced seams feel genuinely high-end.",
    initials: "KM",
    avatarBg: "linear-gradient(135deg, #1f2937, #111111)",
    name: "Kabir Malhotra",
    role: "Verified Buyer",
    location: "Bengaluru, Karnataka",
  },
  {
    stars: 5,
    badge: "Classic Oversized Tee",
    quote:
      "Fabric weight and drape are unreal for the price. Ordered two champagne collared tees and the essential hoodie — every piece is a 10/10.",
    initials: "AK",
    avatarBg: "linear-gradient(135deg, #786348, #4d3f2c)",
    name: "Ananya Kapoor",
    role: "Verified Buyer",
    location: "Chandigarh",
  },
  {
    stars: 5,
    badge: "Tailored Cargo Trousers",
    quote:
      "Super comfortable stretch twill with clean streetwear proportions. Easy 7-day size exchange gave me complete confidence ordering online.",
    initials: "VR",
    avatarBg: "linear-gradient(135deg, #292524, #111111)",
    name: "Vikram Rathore",
    role: "Verified Buyer",
    location: "Jaipur, Rajasthan",
  },
];

const DUPLICATED_REVIEWS = [...REVIEWS, ...REVIEWS];

export function Testimonials() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = useState(false);
  const animRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const scrollPosRef = useRef<number>(0);
  const isInteractingRef = useRef<boolean>(false);

  // Smooth automatic infinite horizontal slider
  useEffect(() => {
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
  }, [isPaused]);

  const handleScroll = useCallback(() => {
    if (scrollRef.current) {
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
  }, []);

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
            {DUPLICATED_REVIEWS.map((rev, idx) => (
              <div key={idx} className="review-card fashion-review-card">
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
                      {rev.role} &bull; {rev.location}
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
