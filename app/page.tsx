"use client";

import React, { useState, useEffect } from "react";
import { TopBar } from "@/components/TopBar";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import {
  TrustStrip,
  CategoryCollections,
  NewArrivalsSection,
  PromoBanner,
  AboutAndBestsellers,
  FashionCatalogSection,
  NewsletterBanner,
} from "@/components/FashionSections";
import { Testimonials } from "@/components/Testimonials";
import { Footer } from "@/components/Footer";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { DEFAULT_HOME_CUSTOMIZATION, HomeCustomization } from "@/lib/homeCustomization";
import { getHeroSlides } from "@/lib/supabaseService";

export default function Home() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [homeCustom, setHomeCustom] = useState<HomeCustomization>(DEFAULT_HOME_CUSTOMIZATION);
  const [heroSlides, setHeroSlides] = useState<any[]>([]);

  useEffect(() => {
    const reloadHeroSlides = () => {
      getHeroSlides().then((slides) => {
        if (slides && slides.length > 0) setHeroSlides(slides);
      });
    };

    reloadHeroSlides();

    try {
      const saved = localStorage.getItem("shk_home_customization");
      if (saved) {
        setHomeCustom((prev) => ({ ...prev, ...JSON.parse(saved) }));
      }
    } catch {}

    fetch("/api/home-customization", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (data && typeof data === "object") {
          setHomeCustom((prev) => ({ ...prev, ...data }));
        }
      })
      .catch(() => {});

    const handleUpdate = () => {
      try {
        const saved = localStorage.getItem("shk_home_customization");
        if (saved) {
          setHomeCustom((prev) => ({ ...prev, ...JSON.parse(saved) }));
        }
      } catch {}
      reloadHeroSlides();
    };

    window.addEventListener("storage", handleUpdate);
    window.addEventListener("shk_home_custom_updated", handleUpdate);
    window.addEventListener("shk_hero_slides_updated", reloadHeroSlides);
    window.addEventListener("focus", reloadHeroSlides);

    return () => {
      window.removeEventListener("storage", handleUpdate);
      window.removeEventListener("shk_home_custom_updated", handleUpdate);
      window.removeEventListener("shk_hero_slides_updated", reloadHeroSlides);
      window.removeEventListener("focus", reloadHeroSlides);
    };
  }, []);

  const handleSelectCategory = (category: string) => {
    setActiveCategory(category);
  };

  return (
    <>
      <TopBar />
      <Header />

      <main>
        <Hero
          badge={homeCustom.heroBadge}
          headline={homeCustom.heroHeadline}
          subtitle={homeCustom.heroSubtitle}
          slides={heroSlides}
        />

        <TrustStrip />

        <CategoryCollections
          activeCategory={activeCategory}
          onSelectCategory={handleSelectCategory}
        />

        <NewArrivalsSection />

        <PromoBanner />

        <AboutAndBestsellers />

        <FashionCatalogSection />

        <Testimonials />

        <NewsletterBanner />
      </main>

      <Footer onSelectCategory={handleSelectCategory} />
      <WhatsAppFloat />
    </>
  );
}
