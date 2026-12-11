"use client";

import { useState, useEffect, useCallback } from "react";
import { Product, PRODUCTS } from "@/data/products";

export function useStoreProducts(): Product[] {
  const [products, setProducts] = useState<Product[]>(PRODUCTS);

  const loadProducts = useCallback(async () => {
    try {
      const res = await fetch("/api/products", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data?.products)) {
        setProducts(data.products);
      }
    } catch {}
  }, []);

  useEffect(() => {
    loadProducts();

    const handleRefresh = () => {
      loadProducts();
    };

    window.addEventListener("shk_products_updated", handleRefresh);
    window.addEventListener("focus", handleRefresh);
    return () => {
      window.removeEventListener("shk_products_updated", handleRefresh);
      window.removeEventListener("focus", handleRefresh);
    };
  }, [loadProducts]);

  return products;
}
