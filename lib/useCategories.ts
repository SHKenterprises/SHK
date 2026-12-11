"use client";

import { useState, useEffect, useCallback } from "react";
import { CLOTHING_CATEGORIES } from "@/data/products";

export interface NavCategoryItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  display_order: number;
  is_active: boolean;
}

const INITIAL_CATEGORIES: NavCategoryItem[] = CLOTHING_CATEGORIES.map((c, idx) => ({
  id: c.id,
  name: c.label,
  slug: c.id,
  description: "",
  image: c.image,
  display_order: idx + 1,
  is_active: true,
}));

export function useStoreCategories(): NavCategoryItem[] {
  const [categories, setCategories] = useState<NavCategoryItem[]>(INITIAL_CATEGORIES);

  const loadCategories = useCallback(async () => {
    try {
      const res = await fetch("/api/categories", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data?.categories)) {
        setCategories(
          data.categories.map((c: any, idx: number) => ({
            id: String(c.id || c.slug || `cat-${idx}`),
            name: String(c.name || c.label || "Category"),
            slug: String(c.slug || c.id || `cat-${idx}`),
            description: String(c.description || ""),
            image: String(c.image || "/images/polo-street-editorial.jpeg"),
            display_order: Number(c.display_order ?? idx + 1),
            is_active: c.is_active === undefined ? true : Boolean(c.is_active),
          }))
        );
      }
    } catch {}
  }, []);

  useEffect(() => {
    loadCategories();

    const handleRefresh = () => {
      loadCategories();
    };

    window.addEventListener("shk_categories_updated", handleRefresh);
    window.addEventListener("focus", handleRefresh);
    return () => {
      window.removeEventListener("shk_categories_updated", handleRefresh);
      window.removeEventListener("focus", handleRefresh);
    };
  }, [loadCategories]);

  return categories;
}
