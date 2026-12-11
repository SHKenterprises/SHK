"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/SvgSprite";
import { ImageKitUpload } from "@/components/ImageKitUpload";

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface AdminCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  display_order: number;
  is_active: boolean;
}

interface AdminProduct {
  id: string;
  title: string;
  slug: string;
  category: string;
  price: number;
  originalPrice: number;
  discount: number;
  image: string;
  shortDesc: string;
  description: string;
  stock: number;
  compatibleBikes: string[];
  is_active: boolean;
}

const SIZE_OPTIONS = ["Size S", "Size M", "Size L", "Size XL", "Size XXL"];

const KPI_STATS = [
  { label: "Total Revenue", value: "₹2,84,500", change: "+14.2% vs last month" },
  { label: "Total Orders", value: "148", change: "+9.4% vs last month" },
  { label: "Customers", value: "92", change: "+18 new this week" },
  { label: "Avg. Order Value", value: "₹1,922", change: "+4.1% vs last month" },
];

const WEEKLY_SALES = [
  { day: "Mon", amount: 28500, percent: 54 },
  { day: "Tue", amount: 34200, percent: 65 },
  { day: "Wed", amount: 31000, percent: 59 },
  { day: "Thu", amount: 42800, percent: 81 },
  { day: "Fri", amount: 52600, percent: 100 },
  { day: "Sat", amount: 49400, percent: 94 },
  { day: "Sun", amount: 46000, percent: 87 },
];

const TOP_PRODUCTS = [
  { name: "SHK Signature Oversized Black Tee", category: "Men's Wear", sold: 54, revenue: "₹48,546" },
  { name: "Champagne Classic Piqué Polo", category: "T-Shirts", sold: 41, revenue: "₹45,059" },
  { name: "Luxury Heavyweight Hoodie", category: "Hoodies", sold: 28, revenue: "₹55,972" },
  { name: "Classic Tailored Oxford Shirt", category: "Oxford Shirts", sold: 25, revenue: "₹37,475" },
];

const RECENT_ORDERS = [
  { id: "SHK-1048", customer: "Rohan Mehta", city: "Mumbai", item: "Signature Oversized Black Tee × 2", total: "₹1,798", payment: "UPI", status: "Delivered" },
  { id: "SHK-1047", customer: "Ananya Kapoor", city: "Delhi", item: "Champagne Classic Piqué Polo", total: "₹1,099", payment: "UPI", status: "Dispatched" },
  { id: "SHK-1046", customer: "Vikram Rathore", city: "Jaipur", item: "Luxury Heavyweight Hoodie", total: "₹1,999", payment: "COD", status: "Processing" },
  { id: "SHK-1045", customer: "Sneha Patil", city: "Pune", item: "Classic Tailored Oxford Shirt × 2", total: "₹2,998", payment: "UPI", status: "Delivered" },
  { id: "SHK-1044", customer: "Aman Sharma", city: "Bengaluru", item: "Linen Relaxed Resort Shirt", total: "₹1,599", payment: "UPI", status: "Dispatched" },
];

function getNextCategoryOrder(list: AdminCategory[]): number {
  if (!list || list.length === 0) return 1;
  const maxOrder = Math.max(...list.map((c) => Number(c.display_order) || 0));
  return maxOrder + 1;
}

function getStatusBadgeStyle(status: string): React.CSSProperties {
  if (status === "Delivered") {
    return { background: "#ecfdf5", color: "#065f46", border: "1px solid #a7f3d0" };
  }
  if (status === "Dispatched") {
    return { background: "#111111", color: "#E8C99F", border: "1px solid #111111" };
  }
  return { background: "#E8C99F", color: "#111111", border: "1px solid rgba(17,17,17,0.16)" };
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [section, setSection] = useState<"dashboard" | "categories" | "products">("dashboard");

  // Categories CRUD State (blank by default; order compares to previous max)
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [catLoading, setCatLoading] = useState(false);
  const [catSource, setCatSource] = useState<string>("");
  const [catView, setCatView] = useState<"list" | "form">("list");
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [catName, setCatName] = useState("");
  const [catSlug, setCatSlug] = useState("");
  const [catImage, setCatImage] = useState("");
  const [catOrder, setCatOrder] = useState<string>("1");
  const [catActive, setCatActive] = useState(true);
  const [catSaving, setCatSaving] = useState(false);
  const [catFeedback, setCatFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Products CRUD State (blank by default; category options fetched from DB)
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [prodLoading, setProdLoading] = useState(false);
  const [prodSource, setProdSource] = useState<string>("");
  const [prodView, setProdView] = useState<"list" | "form">("list");
  const [editingProdId, setEditingProdId] = useState<string | null>(null);
  const [prodTitle, setProdTitle] = useState("");
  const [prodSlug, setProdSlug] = useState("");
  const [prodCategory, setProdCategory] = useState("");
  const [prodPrice, setProdPrice] = useState("");
  const [prodOriginalPrice, setProdOriginalPrice] = useState("");
  const [prodStock, setProdStock] = useState("");
  const [prodImage, setProdImage] = useState("");
  const [prodShortDesc, setProdShortDesc] = useState("");
  const [prodDesc, setProdDesc] = useState("");
  const [prodSizes, setProdSizes] = useState<string[]>(["Size S", "Size M", "Size L", "Size XL"]);
  const [prodActive, setProdActive] = useState(true);
  const [prodSaving, setProdSaving] = useState(false);
  const [prodFeedback, setProdFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const loadCategories = useCallback(async (resetOrder = false) => {
    setCatLoading(true);
    try {
      const res = await fetch("/api/categories?all=1", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        const list: AdminCategory[] = Array.isArray(data.categories) ? data.categories : [];
        setCategories(list);
        setCatSource(data.source || "");
        if (resetOrder) {
          setCatOrder(String(getNextCategoryOrder(list)));
        }
      }
    } catch {} finally {
      setCatLoading(false);
    }
  }, []);

  const loadProducts = useCallback(async () => {
    setProdLoading(true);
    try {
      const res = await fetch("/api/products?all=1", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        const list: AdminProduct[] = Array.isArray(data.products) ? data.products : [];
        setProducts(list);
        setProdSource(data.source || "");
      }
    } catch {} finally {
      setProdLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/auth/me", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (!data?.authenticated || !data?.admin) {
          router.replace("/admin/login");
          return;
        }
        setAdmin(data.admin);
        setLoading(false);
        loadCategories(true);
        loadProducts();
      })
      .catch(() => {
        if (active) router.replace("/admin/login");
      });
    return () => {
      active = false;
    };
  }, [router, loadCategories, loadProducts]);

  // --- Category Handlers ---
  const resetCategoryForm = (list: AdminCategory[] = categories) => {
    setEditingCatId(null);
    setCatName("");
    setCatSlug("");
    setCatImage("");
    setCatOrder(String(getNextCategoryOrder(list)));
    setCatActive(true);
  };

  const openAddCategory = () => {
    resetCategoryForm();
    setCatFeedback(null);
    setCatView("form");
  };

  const startEditCategory = (cat: AdminCategory) => {
    setEditingCatId(cat.id);
    setCatName(cat.name);
    setCatSlug(cat.slug);
    setCatImage(cat.image || "");
    setCatOrder(String(cat.display_order ?? 1));
    setCatActive(Boolean(cat.is_active));
    setCatFeedback(null);
    setCatView("form");
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setCatFeedback(null);
    setCatSaving(true);

    try {
      const payload = {
        name: catName.trim(),
        slug: catSlug.trim() || undefined,
        image: catImage.trim(),
        display_order: Number(catOrder) || getNextCategoryOrder(categories),
        is_active: catActive,
      };

      const url = editingCatId ? `/api/categories/${encodeURIComponent(editingCatId)}` : "/api/categories";
      const method = editingCatId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setCatFeedback({ type: "err", text: data?.error || "Failed to save category." });
      } else {
        setCatFeedback({
          type: "ok",
          text: editingCatId ? `Updated "${data.category?.name}"` : `Added "${data.category?.name}"`,
        });
        resetCategoryForm();
        await loadCategories(true);
        setCatView("list");
        window.dispatchEvent(new Event("shk_categories_updated"));
      }
    } catch {
      setCatFeedback({ type: "err", text: "Network error while saving category." });
    } finally {
      setCatSaving(false);
    }
  };

  const handleDeleteCategory = async (cat: AdminCategory) => {
    setCatFeedback(null);
    try {
      const res = await fetch(`/api/categories/${encodeURIComponent(cat.id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setCatFeedback({ type: "err", text: data?.error || "Could not delete category." });
        return;
      }
      if (editingCatId === cat.id) resetCategoryForm();
      setCatFeedback({ type: "ok", text: `Deleted category "${cat.name}"` });
      await loadCategories(!editingCatId || editingCatId === cat.id);
      window.dispatchEvent(new Event("shk_categories_updated"));
    } catch {
      setCatFeedback({ type: "err", text: "Network error while deleting category." });
    }
  };

  // --- Product Handlers ---
  const resetProductForm = () => {
    setEditingProdId(null);
    setProdTitle("");
    setProdSlug("");
    setProdCategory("");
    setProdPrice("");
    setProdOriginalPrice("");
    setProdStock("");
    setProdImage("");
    setProdShortDesc("");
    setProdDesc("");
    setProdSizes(["Size S", "Size M", "Size L", "Size XL"]);
    setProdActive(true);
  };

  const openAddProduct = () => {
    resetProductForm();
    setProdFeedback(null);
    loadCategories(false);
    setProdView("form");
  };

  const startEditProduct = (prod: AdminProduct) => {
    setEditingProdId(prod.id);
    setProdTitle(prod.title || "");
    setProdSlug(prod.slug || "");
    setProdCategory(prod.category || "");
    setProdPrice(prod.price ? String(prod.price) : "");
    setProdOriginalPrice(prod.originalPrice ? String(prod.originalPrice) : "");
    setProdStock(prod.stock !== undefined ? String(prod.stock) : "");
    setProdImage(prod.image || "");
    setProdShortDesc(prod.shortDesc || "");
    setProdDesc(prod.description || "");
    setProdSizes(
      Array.isArray(prod.compatibleBikes) && prod.compatibleBikes.length > 0
        ? prod.compatibleBikes
        : ["Size S", "Size M", "Size L", "Size XL"]
    );
    setProdActive(prod.is_active !== false);
    setProdFeedback(null);
    loadCategories(false);
    setProdView("form");
  };

  const toggleProductSize = (size: string) => {
    setProdSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setProdFeedback(null);
    setProdSaving(true);

    try {
      const payload = {
        title: prodTitle.trim(),
        slug: prodSlug.trim() || undefined,
        category: prodCategory.trim(),
        price: Number(prodPrice),
        originalPrice: prodOriginalPrice.trim() ? Number(prodOriginalPrice) : undefined,
        stock: prodStock.trim() !== "" ? Number(prodStock) : 25,
        image: prodImage.trim(),
        shortDesc: prodShortDesc.trim(),
        description: prodDesc.trim(),
        sizes: prodSizes,
        is_active: prodActive,
      };

      const url = editingProdId
        ? `/api/products/${encodeURIComponent(editingProdId)}`
        : "/api/products";
      const method = editingProdId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setProdFeedback({ type: "err", text: data?.error || "Failed to save product." });
      } else {
        setProdFeedback({
          type: "ok",
          text: editingProdId ? `Updated "${data.product?.title}"` : `Added "${data.product?.title}"`,
        });
        resetProductForm();
        await loadProducts();
        setProdView("list");
        window.dispatchEvent(new Event("shk_products_updated"));
      }
    } catch {
      setProdFeedback({ type: "err", text: "Network error while saving product." });
    } finally {
      setProdSaving(false);
    }
  };

  const handleDeleteProduct = async (prod: AdminProduct) => {
    setProdFeedback(null);
    try {
      const res = await fetch(`/api/products/${encodeURIComponent(prod.id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setProdFeedback({ type: "err", text: data?.error || "Could not delete product." });
        return;
      }
      if (editingProdId === prod.id) resetProductForm();
      setProdFeedback({ type: "ok", text: `Deleted product "${prod.title}"` });
      await loadProducts();
      window.dispatchEvent(new Event("shk_products_updated"));
    } catch {
      setProdFeedback({ type: "err", text: "Network error while deleting product." });
    }
  };

  const handleSignOut = async () => {
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
    } catch {}
    router.replace("/admin/login");
  };

  const getCategoryLabel = (catSlugOrId: string) => {
    const match = categories.find(
      (c) => c.slug === catSlugOrId || c.id === catSlugOrId
    );
    return match ? match.name : catSlugOrId;
  };

  if (loading || !admin) {
    return (
      <main
        style={{
          minHeight: "100vh",
          background: "#FFFFFF",
          display: "grid",
          placeItems: "center",
          color: "#111111",
          fontWeight: 600,
        }}
      >
        Verifying admin session...
      </main>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#FFFFFF", color: "#111111", display: "flex" }}>
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.55)",
            zIndex: 90,
          }}
        />
      )}

      {/* Luxury Black Sidebar */}
      <aside
        className={`admin-luxury-sidebar ${mobileMenuOpen ? "open" : ""}`}
        style={{
          width: "240px",
          minWidth: "240px",
          background: "#111111",
          color: "#FFFFFF",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "24px 18px",
          borderRight: "1px solid rgba(232,201,159,0.16)",
        }}
      >
        <div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              paddingBottom: "20px",
              marginBottom: "20px",
              borderBottom: "1px solid rgba(255,255,255,0.1)",
            }}
          >
            <div>
              <div style={{ fontSize: "1.35rem", fontWeight: 900, letterSpacing: "0.08em", lineHeight: 1 }}>
                SHK
              </div>
              <div style={{ fontSize: "0.58rem", fontWeight: 700, letterSpacing: "0.24em", color: "#E8C99F", marginTop: "4px" }}>
                ENTERPRISES
              </div>
            </div>
            <button
              type="button"
              className="admin-mobile-close"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close admin menu"
              style={{
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.16)",
                color: "#FFFFFF",
                borderRadius: "8px",
                width: "32px",
                height: "32px",
                placeItems: "center",
                cursor: "pointer",
              }}
            >
              <Icon name="x" style={{ width: "16px", height: "16px" }} />
            </button>
          </div>

          <nav style={{ display: "flex", flexDirection: "column", gap: "8px" }} aria-label="Admin sidebar">
            <button
              type="button"
              onClick={() => {
                setSection("dashboard");
                setMobileMenuOpen(false);
              }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                padding: "11px 14px",
                borderRadius: "10px",
                border: "none",
                background: section === "dashboard" ? "#E8C99F" : "transparent",
                color: section === "dashboard" ? "#111111" : "rgba(255,255,255,0.84)",
                fontWeight: section === "dashboard" ? 800 : 600,
                fontSize: "0.9rem",
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <Icon name="gear" style={{ width: "16px", height: "16px" }} />
              <span>Dashboard</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSection("categories");
                setCatView("list");
                setMobileMenuOpen(false);
              }}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "10px",
                padding: "11px 14px",
                borderRadius: "10px",
                border: "none",
                background: section === "categories" ? "#E8C99F" : "transparent",
                color: section === "categories" ? "#111111" : "rgba(255,255,255,0.84)",
                fontWeight: section === "categories" ? 800 : 600,
                fontSize: "0.9rem",
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}>
                <Icon name="tag" style={{ width: "16px", height: "16px" }} />
                <span>Categories</span>
              </span>
              <span
                style={{
                  fontSize: "0.72rem",
                  fontWeight: 800,
                  padding: "2px 8px",
                  borderRadius: "999px",
                  background: section === "categories" ? "#111111" : "rgba(232,201,159,0.16)",
                  color: "#E8C99F",
                }}
              >
                {categories.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSection("products");
                setProdView("list");
                setMobileMenuOpen(false);
              }}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "10px",
                padding: "11px 14px",
                borderRadius: "10px",
                border: "none",
                background: section === "products" ? "#E8C99F" : "transparent",
                color: section === "products" ? "#111111" : "rgba(255,255,255,0.84)",
                fontWeight: section === "products" ? 800 : 600,
                fontSize: "0.9rem",
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}>
                <Icon name="package" style={{ width: "16px", height: "16px" }} />
                <span>Products</span>
              </span>
              <span
                style={{
                  fontSize: "0.72rem",
                  fontWeight: 800,
                  padding: "2px 8px",
                  borderRadius: "999px",
                  background: section === "products" ? "#111111" : "rgba(232,201,159,0.16)",
                  color: "#E8C99F",
                }}
              >
                {products.length}
              </span>
            </button>
          </nav>
        </div>

        <div style={{ paddingTop: "16px", borderTop: "1px solid rgba(255,255,255,0.1)" }}>
          <div style={{ marginBottom: "12px" }}>
            <div style={{ fontSize: "0.84rem", fontWeight: 700, color: "#FFFFFF" }}>{admin.name}</div>
            <div style={{ fontSize: "0.72rem", color: "rgba(255,255,255,0.6)", overflow: "hidden", textOverflow: "ellipsis" }}>
              {admin.email}
            </div>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              padding: "10px 12px",
              borderRadius: "10px",
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(232,201,159,0.28)",
              color: "#E8C99F",
              fontWeight: 700,
              fontSize: "0.85rem",
              cursor: "pointer",
            }}
          >
            <Icon name="logout" style={{ width: "15px", height: "15px" }} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div style={{ flex: 1, minWidth: 0, background: "#FFFFFF" }}>
        <header
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "18px clamp(16px, 3vw, 32px)",
            borderBottom: "1px solid rgba(17,17,17,0.08)",
            background: "#FFFFFF",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <button
              type="button"
              className="admin-mobile-toggle"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open admin menu"
              style={{
                background: "#111111",
                color: "#E8C99F",
                border: "none",
                borderRadius: "8px",
                width: "36px",
                height: "36px",
                placeItems: "center",
                cursor: "pointer",
              }}
            >
              <Icon name="menu" style={{ width: "18px", height: "18px" }} />
            </button>
            <div>
              <h1 style={{ fontSize: "clamp(1.25rem, 2.2vw, 1.55rem)", fontWeight: 800, margin: 0, color: "#111111" }}>
                {section === "categories"
                  ? "Manage Categories"
                  : section === "products"
                  ? "Manage Products"
                  : "Store Dashboard"}
              </h1>
              <p style={{ fontSize: "0.8rem", color: "#5c5852", margin: "2px 0 0" }}>
                {section === "categories"
                  ? "Add, edit, and delete navbar & collection categories"
                  : section === "products"
                  ? "Add, edit, and delete storefront products by database category"
                  : "SHK ENTERPRISES performance overview"}
              </p>
            </div>
          </div>

          {section === "categories" ? (
            <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
              <span
                style={{
                  padding: "6px 12px",
                  borderRadius: "999px",
                  background: "#F7F4EF",
                  border: "1px solid rgba(17,17,17,0.1)",
                  fontSize: "0.74rem",
                  fontWeight: 700,
                  color: "#111111",
                }}
              >
                {catSource === "supabase" ? "Supabase DB" : "Local Store"}
              </span>
              {catView === "list" ? (
                <button
                  type="button"
                  onClick={openAddCategory}
                  className="btn-champagne"
                  style={{ padding: "8px 16px", fontSize: "0.82rem" }}
                >
                  <Icon name="plus" style={{ width: "14px", height: "14px" }} />
                  <span>Add Category</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    resetCategoryForm();
                    setCatView("list");
                  }}
                  style={{
                    padding: "8px 14px",
                    fontSize: "0.82rem",
                    fontWeight: 700,
                    background: "#F7F4EF",
                    color: "#111111",
                    border: "1px solid rgba(17,17,17,0.16)",
                    borderRadius: "999px",
                    cursor: "pointer",
                  }}
                >
                  <span>← Back to Categories</span>
                </button>
              )}
            </div>
          ) : section === "products" ? (
            <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
              <span
                style={{
                  padding: "6px 12px",
                  borderRadius: "999px",
                  background: "#F7F4EF",
                  border: "1px solid rgba(17,17,17,0.1)",
                  fontSize: "0.74rem",
                  fontWeight: 700,
                  color: "#111111",
                }}
              >
                {prodSource === "supabase" ? "Supabase DB" : "Local Store"}
              </span>
              {prodView === "list" ? (
                <button
                  type="button"
                  onClick={openAddProduct}
                  className="btn-champagne"
                  style={{ padding: "8px 16px", fontSize: "0.82rem" }}
                >
                  <Icon name="plus" style={{ width: "14px", height: "14px" }} />
                  <span>Add Product</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    resetProductForm();
                    setProdView("list");
                  }}
                  style={{
                    padding: "8px 14px",
                    fontSize: "0.82rem",
                    fontWeight: 700,
                    background: "#F7F4EF",
                    color: "#111111",
                    border: "1px solid rgba(17,17,17,0.16)",
                    borderRadius: "999px",
                    cursor: "pointer",
                  }}
                >
                  <span>← Back to Products</span>
                </button>
              )}
            </div>
          ) : (
            <span
              style={{
                padding: "6px 12px",
                borderRadius: "999px",
                background: "#F7F4EF",
                border: "1px solid rgba(17,17,17,0.1)",
                fontSize: "0.76rem",
                fontWeight: 700,
                color: "#111111",
              }}
            >
              Sample Store Metrics
            </span>
          )}
        </header>

        {section === "dashboard" ? (
          <main style={{ padding: "24px clamp(16px, 3vw, 32px) 48px", display: "grid", gap: "24px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(200px, 100%), 1fr))", gap: "16px" }}>
              {KPI_STATS.map((stat) => (
                <div
                  key={stat.label}
                  style={{
                    background: "#F7F4EF",
                    borderRadius: "16px",
                    padding: "20px",
                    border: "1px solid rgba(17,17,17,0.08)",
                  }}
                >
                  <div style={{ fontSize: "0.76rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#5c5852" }}>
                    {stat.label}
                  </div>
                  <div style={{ fontSize: "1.65rem", fontWeight: 800, color: "#111111", margin: "8px 0 6px" }}>
                    {stat.value}
                  </div>
                  <div style={{ fontSize: "0.76rem", fontWeight: 600, color: "#8a6d43" }}>
                    {stat.change}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(300px, 100%), 1fr))", gap: "20px" }}>
              <section
                style={{
                  background: "#F7F4EF",
                  borderRadius: "18px",
                  padding: "22px",
                  border: "1px solid rgba(17,17,17,0.08)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px" }}>
                  <div>
                    <h2 style={{ fontSize: "1.08rem", fontWeight: 800, margin: 0, color: "#111111" }}>
                      Weekly Revenue
                    </h2>
                    <p style={{ fontSize: "0.78rem", color: "#5c5852", margin: "2px 0 0" }}>
                      Last 7 days clothing sales
                    </p>
                  </div>
                  <span style={{ fontSize: "0.84rem", fontWeight: 800, color: "#111111" }}>₹2,84,500</span>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(7, 1fr)",
                    gap: "10px",
                    alignItems: "end",
                    height: "180px",
                    paddingTop: "12px",
                  }}
                >
                  {WEEKLY_SALES.map((bar) => (
                    <div
                      key={bar.day}
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "flex-end",
                        height: "100%",
                        gap: "8px",
                      }}
                    >
                      <div
                        title={`${bar.day}: ₹${bar.amount.toLocaleString("en-IN")}`}
                        style={{
                          width: "100%",
                          maxWidth: "36px",
                          height: `${bar.percent}%`,
                          background: bar.percent === 100 ? "#E8C99F" : "#111111",
                          borderRadius: "8px 8px 4px 4px",
                        }}
                      />
                      <span style={{ fontSize: "0.74rem", fontWeight: 700, color: "#5c5852" }}>
                        {bar.day}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              <section
                style={{
                  background: "#F7F4EF",
                  borderRadius: "18px",
                  padding: "22px",
                  border: "1px solid rgba(17,17,17,0.08)",
                }}
              >
                <h2 style={{ fontSize: "1.08rem", fontWeight: 800, margin: "0 0 4px", color: "#111111" }}>
                  Top Selling Styles
                </h2>
                <p style={{ fontSize: "0.78rem", color: "#5c5852", margin: "0 0 16px" }}>
                  Best performing SHK garments
                </p>

                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {TOP_PRODUCTS.map((item) => (
                    <div
                      key={item.name}
                      style={{
                        background: "#FFFFFF",
                        borderRadius: "12px",
                        padding: "12px 14px",
                        border: "1px solid rgba(17,17,17,0.07)",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "12px",
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: "0.86rem", fontWeight: 700, color: "#111111", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {item.name}
                        </div>
                        <div style={{ fontSize: "0.74rem", color: "#5c5852" }}>
                          {item.category} · {item.sold} units
                        </div>
                      </div>
                      <strong style={{ fontSize: "0.88rem", color: "#111111", flexShrink: 0 }}>
                        {item.revenue}
                      </strong>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <section
              style={{
                background: "#F7F4EF",
                borderRadius: "18px",
                padding: "22px",
                border: "1px solid rgba(17,17,17,0.08)",
              }}
            >
              <h2 style={{ fontSize: "1.08rem", fontWeight: 800, margin: "0 0 4px", color: "#111111" }}>
                Recent Orders
              </h2>
              <p style={{ fontSize: "0.78rem", color: "#5c5852", margin: "0 0 16px" }}>
                Latest storefront orders summary
              </p>

              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem", background: "#FFFFFF", borderRadius: "12px", overflow: "hidden" }}>
                  <thead>
                    <tr style={{ background: "#111111", color: "#E8C99F", textAlign: "left" }}>
                      <th style={{ padding: "12px 14px" }}>Order</th>
                      <th style={{ padding: "12px 14px" }}>Customer</th>
                      <th style={{ padding: "12px 14px" }}>Items</th>
                      <th style={{ padding: "12px 14px" }}>Payment</th>
                      <th style={{ padding: "12px 14px" }}>Total</th>
                      <th style={{ padding: "12px 14px" }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {RECENT_ORDERS.map((ord) => (
                      <tr key={ord.id} style={{ borderBottom: "1px solid rgba(17,17,17,0.07)" }}>
                        <td style={{ padding: "12px 14px", fontWeight: 700, color: "#111111", whiteSpace: "nowrap" }}>#{ord.id}</td>
                        <td style={{ padding: "12px 14px" }}>
                          <div style={{ fontWeight: 600, color: "#111111" }}>{ord.customer}</div>
                          <div style={{ fontSize: "0.74rem", color: "#5c5852" }}>{ord.city}</div>
                        </td>
                        <td style={{ padding: "12px 14px", color: "#5c5852" }}>{ord.item}</td>
                        <td style={{ padding: "12px 14px", fontWeight: 600, color: "#111111" }}>{ord.payment}</td>
                        <td style={{ padding: "12px 14px", fontWeight: 700, color: "#111111", whiteSpace: "nowrap" }}>{ord.total}</td>
                        <td style={{ padding: "12px 14px" }}>
                          <span
                            style={{
                              ...getStatusBadgeStyle(ord.status),
                              display: "inline-block",
                              padding: "4px 10px",
                              borderRadius: "999px",
                              fontSize: "0.74rem",
                              fontWeight: 700,
                              whiteSpace: "nowrap",
                            }}
                          >
                            {ord.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </main>
        ) : section === "categories" ? (
          <main style={{ padding: "20px clamp(14px, 3vw, 32px) 48px", maxWidth: "960px" }}>
            {catView === "form" ? (
              <section
                style={{
                  background: "#F7F4EF",
                  borderRadius: "18px",
                  padding: "clamp(18px, 3vw, 26px)",
                  border: "1px solid rgba(17,17,17,0.08)",
                  maxWidth: "560px",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", marginBottom: "8px", flexWrap: "wrap" }}>
                  <h2 style={{ fontSize: "1.18rem", fontWeight: 800, margin: 0, color: "#111111" }}>
                    {editingCatId ? "Edit Category" : "Add New Category"}
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      resetCategoryForm();
                      setCatView("list");
                    }}
                    style={{
                      background: "#FFFFFF",
                      border: "1px solid rgba(17,17,17,0.14)",
                      borderRadius: "8px",
                      padding: "6px 12px",
                      color: "#111111",
                      fontSize: "0.78rem",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    ← Back
                  </button>
                </div>
                <p style={{ fontSize: "0.8rem", color: "#5c5852", margin: "0 0 16px" }}>
                  Upload a category photo to ImageKit CDN. Order auto-calculates after #{categories.length > 0 ? Math.max(...categories.map((c) => Number(c.display_order) || 0)) : 0}.
                </p>

                {catFeedback && catFeedback.type === "err" && (
                  <div
                    style={{
                      background: "#fef2f2",
                      border: "1px solid #fecaca",
                      color: "#b91c1c",
                      padding: "10px 12px",
                      borderRadius: "10px",
                      fontSize: "0.82rem",
                      fontWeight: 600,
                      marginBottom: "14px",
                    }}
                  >
                    {catFeedback.text}
                  </div>
                )}

                <form onSubmit={handleSaveCategory} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, marginBottom: "5px" }}>
                      Category Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={catName}
                      onChange={(e) => setCatName(e.target.value)}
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

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 110px", gap: "10px" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, marginBottom: "5px" }}>
                        URL Slug
                      </label>
                      <input
                        type="text"
                        value={catSlug}
                        onChange={(e) => setCatSlug(e.target.value)}
                        style={{
                          width: "100%",
                          padding: "10px 12px",
                          borderRadius: "10px",
                          border: "1px solid rgba(17,17,17,0.16)",
                          background: "#FFFFFF",
                          boxSizing: "border-box",
                        }}
                      />
                      <span style={{ display: "block", fontSize: "0.7rem", color: "#5c5852", marginTop: "3px" }}>
                        Leave blank to auto-create
                      </span>
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, marginBottom: "5px" }}>
                        Order
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={catOrder}
                        onChange={(e) => setCatOrder(e.target.value)}
                        style={{
                          width: "100%",
                          padding: "10px 12px",
                          borderRadius: "10px",
                          border: "1px solid rgba(17,17,17,0.16)",
                          background: "#FFFFFF",
                          boxSizing: "border-box",
                        }}
                      />
                      <span style={{ display: "block", fontSize: "0.7rem", color: "#5c5852", marginTop: "3px" }}>
                        Prev max: #{categories.length > 0 ? Math.max(...categories.map((c) => Number(c.display_order) || 0)) : 0}
                      </span>
                    </div>
                  </div>

                  <ImageKitUpload
                    label="Category Image (ImageKit)"
                    folder="/categories"
                    accept="image/*"
                    currentUrl={catImage}
                    onUploaded={(url) => setCatImage(url)}
                  />

                  <label style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "0.84rem", fontWeight: 600, cursor: "pointer" }}>
                    <input
                      type="checkbox"
                      checked={catActive}
                      onChange={(e) => setCatActive(e.target.checked)}
                    />
                    <span>Show in Navbar Collections &amp; Storefront</span>
                  </label>

                  <button type="submit" disabled={catSaving} className="btn-champagne" style={{ width: "100%" }}>
                    <span>
                      {catSaving
                        ? "Saving..."
                        : editingCatId
                        ? "Update Category"
                        : "Add Category"}
                    </span>
                  </button>
                </form>
              </section>
            ) : (
              <section
                style={{
                  background: "#F7F4EF",
                  borderRadius: "18px",
                  padding: "clamp(16px, 3vw, 24px)",
                  border: "1px solid rgba(17,17,17,0.08)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", marginBottom: "16px", flexWrap: "wrap" }}>
                  <div>
                    <h2 style={{ fontSize: "1.12rem", fontWeight: 800, margin: 0, color: "#111111" }}>
                      Database Categories ({categories.length})
                    </h2>
                    <p style={{ fontSize: "0.78rem", color: "#5c5852", margin: "2px 0 0" }}>
                      Active categories appear live in the navbar Collections menu
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={openAddCategory}
                    className="btn-luxury-black"
                    style={{ padding: "9px 16px", fontSize: "0.82rem" }}
                  >
                    <Icon name="plus" style={{ width: "14px", height: "14px" }} />
                    <span>Add Category</span>
                  </button>
                </div>

                {catFeedback && (
                  <div
                    style={{
                      background: catFeedback.type === "ok" ? "#ecfdf5" : "#fef2f2",
                      border: `1px solid ${catFeedback.type === "ok" ? "#a7f3d0" : "#fecaca"}`,
                      color: catFeedback.type === "ok" ? "#065f46" : "#b91c1c",
                      padding: "10px 12px",
                      borderRadius: "10px",
                      fontSize: "0.82rem",
                      fontWeight: 600,
                      marginBottom: "14px",
                    }}
                  >
                    {catFeedback.text}
                  </div>
                )}

                {catLoading ? (
                  <div style={{ padding: "24px 0", textAlign: "center", color: "#5c5852" }}>
                    Loading categories...
                  </div>
                ) : categories.length === 0 ? (
                  <div style={{ background: "#FFFFFF", borderRadius: "12px", padding: "28px 18px", textAlign: "center", color: "#5c5852" }}>
                    <p style={{ margin: "0 0 12px" }}>No categories found yet.</p>
                    <button type="button" onClick={openAddCategory} className="btn-champagne" style={{ padding: "9px 18px", fontSize: "0.84rem" }}>
                      <span>+ Add First Category</span>
                    </button>
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    {categories.map((cat) => (
                      <div key={cat.id} className="admin-cat-row">
                        <div className="admin-cat-info">
                          <img
                            src={cat.image || "/images/polo-street-editorial.jpeg"}
                            alt={cat.name}
                            className="admin-cat-thumb"
                          />
                          <div style={{ minWidth: 0, flex: 1 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", marginBottom: "4px" }}>
                              <strong style={{ fontSize: "0.96rem", color: "#111111" }}>{cat.name}</strong>
                              <span
                                style={{
                                  fontSize: "0.68rem",
                                  fontWeight: 700,
                                  padding: "2px 8px",
                                  borderRadius: "999px",
                                  background: cat.is_active ? "#111111" : "rgba(17,17,17,0.08)",
                                  color: cat.is_active ? "#E8C99F" : "#5c5852",
                                }}
                              >
                                {cat.is_active ? "Active" : "Hidden"}
                              </span>
                            </div>
                            <div style={{ fontSize: "0.78rem", color: "#5c5852", wordBreak: "break-word" }}>
                              Slug: <code>{cat.slug}</code> &nbsp;·&nbsp; Order: #{cat.display_order}
                            </div>
                          </div>
                        </div>

                        <div className="admin-cat-actions">
                          <button
                            type="button"
                            onClick={() => startEditCategory(cat)}
                            className="admin-cat-btn-edit"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCategory(cat)}
                            className="admin-cat-btn-delete"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}
          </main>
        ) : (
          /* PRODUCTS SECTION (Matches Categories UX: List-first + Add/Edit Page View) */
          <main style={{ padding: "20px clamp(14px, 3vw, 32px) 48px", maxWidth: "960px" }}>
            {prodView === "form" ? (
              <section
                style={{
                  background: "#F7F4EF",
                  borderRadius: "18px",
                  padding: "clamp(18px, 3vw, 26px)",
                  border: "1px solid rgba(17,17,17,0.08)",
                  maxWidth: "600px",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", marginBottom: "8px", flexWrap: "wrap" }}>
                  <h2 style={{ fontSize: "1.18rem", fontWeight: 800, margin: 0, color: "#111111" }}>
                    {editingProdId ? "Edit Product" : "Add New Product"}
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      resetProductForm();
                      setProdView("list");
                    }}
                    style={{
                      background: "#FFFFFF",
                      border: "1px solid rgba(17,17,17,0.14)",
                      borderRadius: "8px",
                      padding: "6px 12px",
                      color: "#111111",
                      fontSize: "0.78rem",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    ← Back
                  </button>
                </div>
                <p style={{ fontSize: "0.8rem", color: "#5c5852", margin: "0 0 16px" }}>
                  Enter product details, choose a category loaded from the database, and upload the image to ImageKit.
                </p>

                {prodFeedback && prodFeedback.type === "err" && (
                  <div
                    style={{
                      background: "#fef2f2",
                      border: "1px solid #fecaca",
                      color: "#b91c1c",
                      padding: "10px 12px",
                      borderRadius: "10px",
                      fontSize: "0.82rem",
                      fontWeight: 600,
                      marginBottom: "14px",
                    }}
                  >
                    {prodFeedback.text}
                  </div>
                )}

                <form onSubmit={handleSaveProduct} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, marginBottom: "5px" }}>
                      Product Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={prodTitle}
                      onChange={(e) => setProdTitle(e.target.value)}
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

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(180px, 100%), 1fr))", gap: "10px" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, marginBottom: "5px" }}>
                        Category (from DB) *
                      </label>
                      <select
                        required
                        value={prodCategory}
                        onChange={(e) => setProdCategory(e.target.value)}
                        style={{
                          width: "100%",
                          padding: "10px 12px",
                          borderRadius: "10px",
                          border: "1px solid rgba(17,17,17,0.16)",
                          background: "#FFFFFF",
                          color: "#111111",
                          boxSizing: "border-box",
                        }}
                      >
                        <option value="">Select category</option>
                        {categories.map((c) => (
                          <option key={c.id} value={c.slug || c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, marginBottom: "5px" }}>
                        URL Slug
                      </label>
                      <input
                        type="text"
                        value={prodSlug}
                        onChange={(e) => setProdSlug(e.target.value)}
                        style={{
                          width: "100%",
                          padding: "10px 12px",
                          borderRadius: "10px",
                          border: "1px solid rgba(17,17,17,0.16)",
                          background: "#FFFFFF",
                          boxSizing: "border-box",
                        }}
                      />
                      <span style={{ display: "block", fontSize: "0.7rem", color: "#5c5852", marginTop: "3px" }}>
                        Blank = auto-create from title
                      </span>
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(140px, 100%), 1fr))", gap: "10px" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, marginBottom: "5px" }}>
                        Selling Price (₹) *
                      </label>
                      <input
                        type="number"
                        required
                        min={1}
                        value={prodPrice}
                        onChange={(e) => setProdPrice(e.target.value)}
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
                        Original Price (₹)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={prodOriginalPrice}
                        onChange={(e) => setProdOriginalPrice(e.target.value)}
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
                        Stock Qty
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={prodStock}
                        onChange={(e) => setProdStock(e.target.value)}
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

                  <ImageKitUpload
                    label="Product Image (ImageKit)"
                    folder="/products"
                    accept="image/*"
                    currentUrl={prodImage}
                    onUploaded={(url) => setProdImage(url)}
                  />

                  <div>
                    <div style={{ fontSize: "0.8rem", fontWeight: 700, marginBottom: "6px" }}>
                      Available Sizes
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                      {SIZE_OPTIONS.map((sz) => {
                        const selected = prodSizes.includes(sz);
                        return (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => toggleProductSize(sz)}
                            style={{
                              padding: "6px 12px",
                              borderRadius: "999px",
                              border: "1px solid rgba(17,17,17,0.16)",
                              background: selected ? "#111111" : "#FFFFFF",
                              color: selected ? "#E8C99F" : "#111111",
                              fontSize: "0.76rem",
                              fontWeight: 700,
                              cursor: "pointer",
                            }}
                          >
                            {sz}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, marginBottom: "5px" }}>
                      Short Summary
                    </label>
                    <input
                      type="text"
                      value={prodShortDesc}
                      onChange={(e) => setProdShortDesc(e.target.value)}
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
                      Full Product Details
                    </label>
                    <textarea
                      rows={3}
                      value={prodDesc}
                      onChange={(e) => setProdDesc(e.target.value)}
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

                  <label style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "0.84rem", fontWeight: 600, cursor: "pointer" }}>
                    <input
                      type="checkbox"
                      checked={prodActive}
                      onChange={(e) => setProdActive(e.target.checked)}
                    />
                    <span>Show in Storefront Catalog</span>
                  </label>

                  <button type="submit" disabled={prodSaving} className="btn-champagne" style={{ width: "100%" }}>
                    <span>
                      {prodSaving
                        ? "Saving..."
                        : editingProdId
                        ? "Update Product"
                        : "Add Product"}
                    </span>
                  </button>
                </form>
              </section>
            ) : (
              <section
                style={{
                  background: "#F7F4EF",
                  borderRadius: "18px",
                  padding: "clamp(16px, 3vw, 24px)",
                  border: "1px solid rgba(17,17,17,0.08)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", marginBottom: "16px", flexWrap: "wrap" }}>
                  <div>
                    <h2 style={{ fontSize: "1.12rem", fontWeight: 800, margin: 0, color: "#111111" }}>
                      Database Products ({products.length})
                    </h2>
                    <p style={{ fontSize: "0.78rem", color: "#5c5852", margin: "2px 0 0" }}>
                      Active products appear live across Shop and Collections
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={openAddProduct}
                    className="btn-luxury-black"
                    style={{ padding: "9px 16px", fontSize: "0.82rem" }}
                  >
                    <Icon name="plus" style={{ width: "14px", height: "14px" }} />
                    <span>Add Product</span>
                  </button>
                </div>

                {prodFeedback && (
                  <div
                    style={{
                      background: prodFeedback.type === "ok" ? "#ecfdf5" : "#fef2f2",
                      border: `1px solid ${prodFeedback.type === "ok" ? "#a7f3d0" : "#fecaca"}`,
                      color: prodFeedback.type === "ok" ? "#065f46" : "#b91c1c",
                      padding: "10px 12px",
                      borderRadius: "10px",
                      fontSize: "0.82rem",
                      fontWeight: 600,
                      marginBottom: "14px",
                    }}
                  >
                    {prodFeedback.text}
                  </div>
                )}

                {prodLoading ? (
                  <div style={{ padding: "24px 0", textAlign: "center", color: "#5c5852" }}>
                    Loading products...
                  </div>
                ) : products.length === 0 ? (
                  <div style={{ background: "#FFFFFF", borderRadius: "12px", padding: "28px 18px", textAlign: "center", color: "#5c5852" }}>
                    <p style={{ margin: "0 0 12px" }}>No products found yet.</p>
                    <button type="button" onClick={openAddProduct} className="btn-champagne" style={{ padding: "9px 18px", fontSize: "0.84rem" }}>
                      <span>+ Add First Product</span>
                    </button>
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    {products.map((prod) => (
                      <div key={prod.id} className="admin-cat-row">
                        <div className="admin-cat-info">
                          <img
                            src={prod.image || "/images/polo-street-editorial.jpeg"}
                            alt={prod.title}
                            className="admin-cat-thumb"
                          />
                          <div style={{ minWidth: 0, flex: 1 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", marginBottom: "4px" }}>
                              <strong style={{ fontSize: "0.96rem", color: "#111111" }}>{prod.title}</strong>
                              <span
                                style={{
                                  fontSize: "0.68rem",
                                  fontWeight: 700,
                                  padding: "2px 8px",
                                  borderRadius: "999px",
                                  background: prod.is_active ? "#111111" : "rgba(17,17,17,0.08)",
                                  color: prod.is_active ? "#E8C99F" : "#5c5852",
                                }}
                              >
                                {prod.is_active ? "Active" : "Hidden"}
                              </span>
                            </div>
                            <div style={{ fontSize: "0.78rem", color: "#5c5852", wordBreak: "break-word" }}>
                              Category: <strong>{getCategoryLabel(prod.category)}</strong> &nbsp;·&nbsp; ₹{Number(prod.price || 0).toLocaleString("en-IN")}
                              {prod.originalPrice > prod.price && (
                                <span> (MRP ₹{Number(prod.originalPrice).toLocaleString("en-IN")})</span>
                              )}
                              {" "}· Stock: {prod.stock}
                            </div>
                          </div>
                        </div>

                        <div className="admin-cat-actions">
                          <button
                            type="button"
                            onClick={() => startEditProduct(prod)}
                            className="admin-cat-btn-edit"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(prod)}
                            className="admin-cat-btn-delete"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}
          </main>
        )}
      </div>
    </div>
  );
}
