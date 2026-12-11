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

interface AdminOrderItem {
  productId?: string;
  slug?: string;
  title: string;
  image: string;
  price: number;
  quantity: number;
  size?: string;
  category?: string;
}

interface AdminOrder {
  id: string;
  order_number: string;
  user_id: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  delivery_method: string;
  payment_method: string;
  subtotal: number;
  discount: number;
  shipping_fee: number;
  total: number;
  status: string;
  tracking_number: string | null;
  items: AdminOrderItem[];
  notes: string | null;
  created_at: string;
  updated_at: string;
}

interface AdminSiteUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  role: string;
  is_active: boolean;
  created_at: string;
  ordersCount: number;
  totalSpend: number;
  lastOrderAt: string | null;
}

interface AdminSiteVisit {
  id: string;
  visitor_id: string;
  visitor_type: "Guest" | "Registered";
  user_id: string | null;
  user_name: string;
  user_email: string;
  path: string;
  device: string;
  referrer: string;
  created_at: string;
}

interface AdminVisitSummary {
  totalVisits: number;
  uniqueVisitors: number;
  registeredVisits: number;
  guestVisits: number;
  topPages: Array<{ path: string; count: number }>;
}

interface AdminHeroSlide {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  ctaText: string;
  ctaLink: string;
  image: string;
  status: "Active" | "Draft";
  order: number;
}

interface AdminTestimonial {
  id: string;
  name: string;
  role: string;
  location: string;
  badge: string;
  quote: string;
  stars: number;
  display_order: number;
  is_active: boolean;
}

interface AdminSubscriber {
  id: string;
  email: string;
  status: string;
  created_at: string;
}

interface AdminContactIssue {
  id: string;
  ticket_number: string;
  name: string;
  email: string;
  phone: string;
  category: string;
  order_number: string;
  subject: string;
  message: string;
  status: "Open" | "In Progress" | "Resolved";
  admin_notes: string;
  created_at: string;
}

const SIZE_OPTIONS = ["Size S", "Size M", "Size L", "Size XL", "Size XXL"];
const ISSUE_STATUS_OPTIONS = ["Open", "In Progress", "Resolved"] as const;
const ORDER_STATUS_OPTIONS = [
  "Pending",
  "Processing",
  "Dispatched",
  "Delivered",
  "Cancelled",
] as const;

function getNextCategoryOrder(list: AdminCategory[]): number {
  if (!list || list.length === 0) return 1;
  const maxOrder = Math.max(...list.map((c) => Number(c.display_order) || 0));
  return maxOrder + 1;
}

function getStatusBadgeStyle(status: string): React.CSSProperties {
  const normalized = (status || "").toLowerCase();
  if (normalized === "delivered") {
    return { background: "#ecfdf5", color: "#065f46", border: "1px solid #a7f3d0" };
  }
  if (normalized === "dispatched") {
    return { background: "#111111", color: "#E8C99F", border: "1px solid #111111" };
  }
  if (normalized === "cancelled") {
    return { background: "#fef2f2", color: "#b91c1c", border: "1px solid #fecaca" };
  }
  if (normalized === "pending") {
    return { background: "#fef3c7", color: "#92400e", border: "1px solid #fde68a" };
  }
  return { background: "#E8C99F", color: "#111111", border: "1px solid rgba(17,17,17,0.16)" };
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [section, setSection] = useState<
    "dashboard" | "categories" | "products" | "orders" | "users" | "home" | "newsletter" | "issues"
  >("dashboard");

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

  // Orders Management State
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersSource, setOrdersSource] = useState<string>("");
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>("All");
  const [orderSearch, setOrderSearch] = useState<string>("");
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [orderStatusDraft, setOrderStatusDraft] = useState<string>("Pending");
  const [orderTrackingDraft, setOrderTrackingDraft] = useState<string>("");
  const [orderNotesDraft, setOrderNotesDraft] = useState<string>("");
  const [orderUpdatingId, setOrderUpdatingId] = useState<string | null>(null);
  const [orderFeedback, setOrderFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Website Users & Visitors State
  const [siteUsers, setSiteUsers] = useState<AdminSiteUser[]>([]);
  const [usersSource, setUsersSource] = useState<string>("");
  const [usersLoading, setUsersLoading] = useState(false);
  const [userSearch, setUserSearch] = useState("");
  const [siteVisits, setSiteVisits] = useState<AdminSiteVisit[]>([]);
  const [visitSummary, setVisitSummary] = useState<AdminVisitSummary>({
    totalVisits: 0,
    uniqueVisitors: 0,
    registeredVisits: 0,
    guestVisits: 0,
    topPages: [],
  });

  // Home CMS State: Hero Slides & Client Testimonials
  const [homeSubTab, setHomeSubTab] = useState<"hero" | "clients">("hero");
  const [heroSlides, setHeroSlides] = useState<AdminHeroSlide[]>([]);
  const [heroLoading, setHeroLoading] = useState(false);
  const [heroSource, setHeroSource] = useState("");
  const [heroView, setHeroView] = useState<"list" | "form">("list");
  const [editingHeroId, setEditingHeroId] = useState<string | null>(null);
  const [heroBadge, setHeroBadge] = useState("SHK ENTERPRISES");
  const [heroTitle, setHeroTitle] = useState("");
  const [heroSubtitle, setHeroSubtitle] = useState("");
  const [heroCtaText, setHeroCtaText] = useState("Shop Now");
  const [heroCtaLink, setHeroCtaLink] = useState("/products");
  const [heroImage, setHeroImage] = useState("");
  const [heroOrder, setHeroOrder] = useState("1");
  const [heroStatus, setHeroStatus] = useState<"Active" | "Draft">("Active");
  const [heroSaving, setHeroSaving] = useState(false);
  const [heroFeedback, setHeroFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [testimonials, setTestimonials] = useState<AdminTestimonial[]>([]);
  const [clientLoading, setClientLoading] = useState(false);
  const [clientSource, setClientSource] = useState("");
  const [clientView, setClientView] = useState<"list" | "form">("list");
  const [editingClientId, setEditingClientId] = useState<string | null>(null);
  const [clientName, setClientName] = useState("");
  const [clientRole, setClientRole] = useState("Verified Buyer");
  const [clientLocation, setClientLocation] = useState("");
  const [clientBadge, setClientBadge] = useState("");
  const [clientQuote, setClientQuote] = useState("");
  const [clientStars, setClientStars] = useState("5");
  const [clientOrder, setClientOrder] = useState("1");
  const [clientActive, setClientActive] = useState(true);
  const [clientSaving, setClientSaving] = useState(false);
  const [clientFeedback, setClientFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Newsletter Subscribers State
  const [subscribers, setSubscribers] = useState<AdminSubscriber[]>([]);
  const [subsLoading, setSubsLoading] = useState(false);
  const [subsSource, setSubsSource] = useState("");
  const [subsSearch, setSubsSearch] = useState("");
  const [subsFeedback, setSubsFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Contact Issues State
  const [issues, setIssues] = useState<AdminContactIssue[]>([]);
  const [issuesLoading, setIssuesLoading] = useState(false);
  const [issuesSource, setIssuesSource] = useState("");
  const [issueStatusFilter, setIssueStatusFilter] = useState("All");
  const [issueSearch, setIssueSearch] = useState("");
  const [issueFeedback, setIssueFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [issueUpdatingId, setIssueUpdatingId] = useState<string | null>(null);
  const [issueNotesDraft, setIssueNotesDraft] = useState<Record<string, string>>({});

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
    } catch { } finally {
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
    } catch { } finally {
      setProdLoading(false);
    }
  }, []);

  const loadOrders = useCallback(async () => {
    setOrdersLoading(true);
    try {
      const res = await fetch("/api/orders", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        const list: AdminOrder[] = Array.isArray(data.orders) ? data.orders : [];
        setOrders(list);
        setOrdersSource(data.source || "");
      }
    } catch { } finally {
      setOrdersLoading(false);
    }
  }, []);

  const loadUsersAndVisits = useCallback(async () => {
    setUsersLoading(true);
    try {
      const [usersRes, visitsRes] = await Promise.all([
        fetch("/api/admin/users", { cache: "no-store" }),
        fetch("/api/analytics/visit", { cache: "no-store" }),
      ]);
      if (usersRes.ok) {
        const data = await usersRes.json();
        setSiteUsers(Array.isArray(data.users) ? data.users : []);
        setUsersSource(data.source || "");
      }
      if (visitsRes.ok) {
        const vData = await visitsRes.json();
        setSiteVisits(Array.isArray(vData.visits) ? vData.visits : []);
        if (vData.summary) setVisitSummary(vData.summary);
      }
    } catch { } finally {
      setUsersLoading(false);
    }
  }, []);

  const loadHeroSlides = useCallback(async () => {
    setHeroLoading(true);
    try {
      const res = await fetch("/api/hero-slides?all=1", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        const list: AdminHeroSlide[] = Array.isArray(data.slides)
          ? data.slides
          : Array.isArray(data)
            ? data
            : [];
        setHeroSlides(list);
        setHeroSource(data.source || "");
        const primary = list[0];
        if (primary) {
          setEditingHeroId(primary.id || "SLIDE-1");
          setHeroBadge(primary.badge || "SHK ENTERPRISES");
          setHeroTitle(primary.title || "Wear Your Attitude");
          setHeroSubtitle(
            primary.subtitle ||
            "Upgrade your wardrobe with the latest trends and unmatched quality."
          );
          setHeroCtaText(primary.ctaText || "Shop Now");
          setHeroCtaLink(primary.ctaLink || "/products");
          setHeroImage(primary.image ?? "");
          setHeroStatus(primary.status === "Draft" ? "Draft" : "Active");
        } else {
          setEditingHeroId("SLIDE-1");
          setHeroBadge("SHK ENTERPRISES");
          setHeroTitle("Wear Your Attitude");
          setHeroSubtitle("Upgrade your wardrobe with the latest trends and unmatched quality.");
          setHeroCtaText("Shop Now");
          setHeroCtaLink("/products");
          setHeroImage("/images/hero-image.png");
          setHeroStatus("Active");
        }
      }
    } catch { } finally {
      setHeroLoading(false);
    }
  }, []);

  const loadTestimonials = useCallback(async () => {
    setClientLoading(true);
    try {
      const res = await fetch("/api/testimonials?all=1", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setTestimonials(Array.isArray(data.testimonials) ? data.testimonials : []);
        setClientSource(data.source || "");
      }
    } catch { } finally {
      setClientLoading(false);
    }
  }, []);

  const loadSubscribers = useCallback(async () => {
    setSubsLoading(true);
    try {
      const res = await fetch("/api/newsletter", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setSubscribers(Array.isArray(data.subscribers) ? data.subscribers : []);
        setSubsSource(data.source || "");
      }
    } catch { } finally {
      setSubsLoading(false);
    }
  }, []);

  const loadIssues = useCallback(async () => {
    setIssuesLoading(true);
    try {
      const res = await fetch("/api/contact-issues", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        const list: AdminContactIssue[] = Array.isArray(data.issues) ? data.issues : [];
        setIssues(list);
        setIssuesSource(data.source || "");
        const notesMap: Record<string, string> = {};
        list.forEach((iss) => {
          notesMap[iss.id] = iss.admin_notes || "";
        });
        setIssueNotesDraft(notesMap);
      }
    } catch { } finally {
      setIssuesLoading(false);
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
        loadOrders();
        loadUsersAndVisits();
        loadHeroSlides();
        loadTestimonials();
        loadSubscribers();
        loadIssues();
      })
      .catch(() => {
        if (active) router.replace("/admin/login");
      });
    return () => {
      active = false;
    };
  }, [
    router,
    loadCategories,
    loadProducts,
    loadOrders,
    loadUsersAndVisits,
    loadHeroSlides,
    loadTestimonials,
    loadSubscribers,
    loadIssues,
  ]);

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

  // --- Orders Handlers ---
  const openOrderDetail = (ord: AdminOrder) => {
    setSelectedOrder(ord);
    setOrderStatusDraft(ord.status || "Pending");
    setOrderTrackingDraft(ord.tracking_number || "");
    setOrderNotesDraft(ord.notes || "");
    setOrderFeedback(null);
  };

  const handleQuickStatusChange = async (ord: AdminOrder, newStatus: string) => {
    const key = ord.id || ord.order_number;
    setOrderUpdatingId(key);
    setOrderFeedback(null);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(key)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        setOrderFeedback({ type: "err", text: data?.error || "Could not update order status." });
        return;
      }
      const updated: AdminOrder = data.order;
      setOrders((prev) =>
        prev.map((item) =>
          item.order_number === updated.order_number || item.id === updated.id ? updated : item
        )
      );
      if (selectedOrder && (selectedOrder.id === updated.id || selectedOrder.order_number === updated.order_number)) {
        setSelectedOrder(updated);
        setOrderStatusDraft(updated.status);
      }
      setOrderFeedback({
        type: "ok",
        text: `Updated #${updated.order_number} status to ${updated.status}`,
      });
    } catch {
      setOrderFeedback({ type: "err", text: "Network error while updating order status." });
    } finally {
      setOrderUpdatingId(null);
    }
  };

  const handleSaveOrderUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    const key = selectedOrder.id || selectedOrder.order_number;
    setOrderUpdatingId(key);
    setOrderFeedback(null);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(key)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: orderStatusDraft,
          tracking_number: orderTrackingDraft.trim() || null,
          notes: orderNotesDraft.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setOrderFeedback({ type: "err", text: data?.error || "Could not update order." });
        return;
      }
      const updated: AdminOrder = data.order;
      setOrders((prev) =>
        prev.map((item) =>
          item.order_number === updated.order_number || item.id === updated.id ? updated : item
        )
      );
      setSelectedOrder(updated);
      setOrderFeedback({
        type: "ok",
        text: `Saved #${updated.order_number} (${updated.status})`,
      });
    } catch {
      setOrderFeedback({ type: "err", text: "Network error while saving order." });
    } finally {
      setOrderUpdatingId(null);
    }
  };

  const handleDeleteOrder = async (ord: AdminOrder) => {
    const key = ord.id || ord.order_number;
    setOrderUpdatingId(key);
    setOrderFeedback(null);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(key)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setOrderFeedback({ type: "err", text: data?.error || "Could not delete order." });
        return;
      }
      setOrders((prev) =>
        prev.filter((item) => item.id !== ord.id && item.order_number !== ord.order_number)
      );
      if (selectedOrder && (selectedOrder.id === ord.id || selectedOrder.order_number === ord.order_number)) {
        setSelectedOrder(null);
      }
      setOrderFeedback({ type: "ok", text: `Deleted order #${ord.order_number}` });
    } catch {
      setOrderFeedback({ type: "err", text: "Network error while deleting order." });
    } finally {
      setOrderUpdatingId(null);
    }
  };

  // --- Single Homepage Hero Image Handler ---
  const handleSaveHeroSlide = async (e: React.FormEvent) => {
    e.preventDefault();
    setHeroFeedback(null);
    setHeroSaving(true);
    try {
      const res = await fetch("/api/hero-slides", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingHeroId || "SLIDE-1",
          badge: heroBadge.trim() || "SHK ENTERPRISES",
          title: heroTitle.trim() || "Wear Your Attitude",
          subtitle: heroSubtitle.trim(),
          ctaText: heroCtaText.trim() || "Shop Now",
          ctaLink: heroCtaLink.trim() || "/products",
          image: heroImage.trim(),
          order: 1,
          status: "Active",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setHeroFeedback({ type: "err", text: data?.error || "Could not update hero image." });
      } else {
        setHeroFeedback({
          type: "ok",
          text: "Homepage Hero image and details updated.",
        });
        await loadHeroSlides();
        window.dispatchEvent(new Event("shk_hero_slides_updated"));
      }
    } catch {
      setHeroFeedback({ type: "err", text: "Network error while saving hero image." });
    } finally {
      setHeroSaving(false);
    }
  };

  // --- Client Testimonials Handlers ---
  const resetClientForm = (list: AdminTestimonial[] = testimonials) => {
    setEditingClientId(null);
    setClientName("");
    setClientRole("Verified Buyer");
    setClientLocation("");
    setClientBadge("");
    setClientQuote("");
    setClientStars("5");
    const maxOrder =
      list.length > 0
        ? Math.max(...list.map((t) => Number(t.display_order) || 0))
        : 0;
    setClientOrder(String(maxOrder + 1));
    setClientActive(true);
  };

  const openAddClientReview = () => {
    resetClientForm();
    setClientFeedback(null);
    setClientView("form");
  };

  const startEditClientReview = (rev: AdminTestimonial) => {
    setEditingClientId(rev.id);
    setClientName(rev.name);
    setClientRole(rev.role || "Verified Buyer");
    setClientLocation(rev.location || "");
    setClientBadge(rev.badge || "");
    setClientQuote(rev.quote || "");
    setClientStars(String(rev.stars || 5));
    setClientOrder(String(rev.display_order || 1));
    setClientActive(Boolean(rev.is_active));
    setClientFeedback(null);
    setClientView("form");
  };

  const handleSaveClientReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setClientFeedback(null);
    setClientSaving(true);
    try {
      const url = editingClientId
        ? `/api/testimonials/${encodeURIComponent(editingClientId)}`
        : "/api/testimonials";
      const method = editingClientId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: clientName.trim(),
          role: clientRole.trim() || "Verified Buyer",
          location: clientLocation.trim(),
          badge: clientBadge.trim() || "SHK Collection",
          quote: clientQuote.trim(),
          stars: Number(clientStars) || 5,
          display_order: Number(clientOrder) || 1,
          is_active: clientActive,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setClientFeedback({ type: "err", text: data?.error || "Could not save client review." });
      } else {
        setClientFeedback({
          type: "ok",
          text: editingClientId ? `Updated review by "${clientName}"` : `Added review by "${clientName}"`,
        });
        resetClientForm();
        await loadTestimonials();
        setClientView("list");
        window.dispatchEvent(new Event("shk_testimonials_updated"));
      }
    } catch {
      setClientFeedback({ type: "err", text: "Network error while saving review." });
    } finally {
      setClientSaving(false);
    }
  };

  const handleDeleteClientReview = async (rev: AdminTestimonial) => {
    setClientFeedback(null);
    try {
      const res = await fetch(`/api/testimonials/${encodeURIComponent(rev.id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setClientFeedback({ type: "err", text: data?.error || "Could not delete review." });
        return;
      }
      setClientFeedback({ type: "ok", text: `Deleted review by "${rev.name}"` });
      await loadTestimonials();
      window.dispatchEvent(new Event("shk_testimonials_updated"));
    } catch {
      setClientFeedback({ type: "err", text: "Network error while deleting review." });
    }
  };

  // --- Newsletter Delete Handler ---
  const handleDeleteSubscriber = async (sub: AdminSubscriber) => {
    setSubsFeedback(null);
    try {
      const res = await fetch(`/api/newsletter/${encodeURIComponent(sub.id || sub.email)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setSubsFeedback({ type: "err", text: data?.error || "Could not remove subscriber." });
        return;
      }
      setSubscribers((prev) => prev.filter((s) => s.id !== sub.id && s.email !== sub.email));
      setSubsFeedback({ type: "ok", text: `Removed "${sub.email}" from newsletter` });
    } catch {
      setSubsFeedback({ type: "err", text: "Network error while removing subscriber." });
    }
  };

  // --- Contact Issues Handlers ---
  const handleUpdateIssue = async (iss: AdminContactIssue, newStatus?: string) => {
    setIssueUpdatingId(iss.id);
    setIssueFeedback(null);
    try {
      const statusToSave = newStatus || iss.status;
      const notesToSave = issueNotesDraft[iss.id] ?? iss.admin_notes ?? "";
      const res = await fetch(`/api/contact-issues/${encodeURIComponent(iss.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: statusToSave,
          admin_notes: notesToSave,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setIssueFeedback({ type: "err", text: data?.error || "Could not update issue." });
        return;
      }
      setIssues((prev) => prev.map((x) => (x.id === iss.id ? data.issue : x)));
      setIssueFeedback({
        type: "ok",
        text: `Updated #${iss.ticket_number} (${data.issue.status})`,
      });
    } catch {
      setIssueFeedback({ type: "err", text: "Network error while updating issue." });
    } finally {
      setIssueUpdatingId(null);
    }
  };

  const handleDeleteIssue = async (iss: AdminContactIssue) => {
    setIssueUpdatingId(iss.id);
    setIssueFeedback(null);
    try {
      const res = await fetch(`/api/contact-issues/${encodeURIComponent(iss.id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setIssueFeedback({ type: "err", text: data?.error || "Could not delete issue." });
        return;
      }
      setIssues((prev) => prev.filter((x) => x.id !== iss.id));
      setIssueFeedback({ type: "ok", text: `Deleted ticket #${iss.ticket_number}` });
    } catch {
      setIssueFeedback({ type: "err", text: "Network error while deleting issue." });
    } finally {
      setIssueUpdatingId(null);
    }
  };

  const handleSignOut = async () => {
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
    } catch { }
    router.replace("/admin/login");
  };

  const getCategoryLabel = (catSlugOrId: string) => {
    const match = categories.find(
      (c) => c.slug === catSlugOrId || c.id === catSlugOrId
    );
    return match ? match.name : catSlugOrId;
  };

  const filteredOrders = orders.filter((ord) => {
    const matchesStatus =
      orderStatusFilter === "All" ||
      ord.status.toLowerCase() === orderStatusFilter.toLowerCase();
    const q = orderSearch.trim().toLowerCase();
    if (!q) return matchesStatus;
    const itemTitles = (ord.items || []).map((i) => i.title || "").join(" ").toLowerCase();
    return (
      matchesStatus &&
      (ord.order_number.toLowerCase().includes(q) ||
        ord.customer_name.toLowerCase().includes(q) ||
        ord.customer_email.toLowerCase().includes(q) ||
        ord.customer_phone.toLowerCase().includes(q) ||
        itemTitles.includes(q))
    );
  });

  const filteredUsers = siteUsers.filter((u) => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.phone.toLowerCase().includes(q) ||
      u.city.toLowerCase().includes(q)
    );
  });

  const filteredSubscribers = subscribers.filter((s) => {
    const q = subsSearch.trim().toLowerCase();
    return !q || s.email.toLowerCase().includes(q);
  });

  const filteredIssues = issues.filter((iss) => {
    const matchesStatus =
      issueStatusFilter === "All" ||
      iss.status.toLowerCase() === issueStatusFilter.toLowerCase();
    const q = issueSearch.trim().toLowerCase();
    if (!q) return matchesStatus;
    return (
      matchesStatus &&
      (iss.ticket_number.toLowerCase().includes(q) ||
        iss.name.toLowerCase().includes(q) ||
        iss.email.toLowerCase().includes(q) ||
        iss.subject.toLowerCase().includes(q) ||
        iss.order_number.toLowerCase().includes(q))
    );
  });

  const liveRevenue = orders
    .filter((o) => o.status.toLowerCase() !== "cancelled")
    .reduce((sum, o) => sum + Number(o.total || 0), 0);
  const pendingOrdersCount = orders.filter(
    (o) => o.status === "Pending" || o.status === "Processing"
  ).length;
  const openIssuesCount = issues.filter((i) => i.status !== "Resolved").length;

  const nonCancelledOrders = orders.filter(
    (o) => o.status.toLowerCase() !== "cancelled"
  );

  const weeklySalesData = (() => {
    const days: Array<{ key: string; day: string; amount: number }> = [];
    const now = new Date();
    for (let offset = 6; offset >= 0; offset--) {
      const d = new Date(now);
      d.setDate(now.getDate() - offset);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
        d.getDate()
      ).padStart(2, "0")}`;
      const day = d.toLocaleDateString("en-US", { weekday: "short" });
      days.push({ key, day, amount: 0 });
    }
    for (const ord of nonCancelledOrders) {
      const dt = new Date(ord.created_at);
      if (Number.isNaN(dt.getTime())) continue;
      const ordKey = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(
        dt.getDate()
      ).padStart(2, "0")}`;
      const slot = days.find((d) => d.key === ordKey);
      if (slot) slot.amount += Number(ord.total || 0);
    }
    const maxAmount = Math.max(...days.map((d) => d.amount), 0);
    return days.map((d) => ({
      ...d,
      isPeak: maxAmount > 0 && d.amount === maxAmount,
      percent:
        maxAmount > 0 && d.amount > 0
          ? Math.max(12, Math.round((d.amount / maxAmount) * 100))
          : 4,
    }));
  })();

  const weeklyRevenueTotal = weeklySalesData.reduce(
    (sum, d) => sum + d.amount,
    0
  );

  const topSellingStyles = (() => {
    const map = new Map<
      string,
      { name: string; category: string; sold: number; revenue: number }
    >();
    for (const ord of nonCancelledOrders) {
      for (const it of ord.items || []) {
        const key = it.productId || it.title;
        if (!key) continue;
        const prodMatch = products.find(
          (p) => p.id === it.productId || p.title === it.title
        );
        const catRaw = it.category || prodMatch?.category || "Apparel";
        const catLabel = getCategoryLabel(catRaw);
        const qty = Number(it.quantity || 1);
        const lineRev = Number(it.price || 0) * qty;
        const prev = map.get(key);
        if (prev) {
          prev.sold += qty;
          prev.revenue += lineRev;
        } else {
          map.set(key, {
            name: it.title || "SHK Garment",
            category: catLabel,
            sold: qty,
            revenue: lineRev,
          });
        }
      }
    }
    return Array.from(map.values())
      .sort((a, b) => b.sold - a.sold || b.revenue - a.revenue)
      .slice(0, 5);
  })();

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

            <button
              type="button"
              onClick={() => {
                setSection("orders");
                setSelectedOrder(null);
                setMobileMenuOpen(false);
                loadOrders();
              }}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "10px",
                padding: "11px 14px",
                borderRadius: "10px",
                border: "none",
                background: section === "orders" ? "#E8C99F" : "transparent",
                color: section === "orders" ? "#111111" : "rgba(255,255,255,0.84)",
                fontWeight: section === "orders" ? 800 : 600,
                fontSize: "0.9rem",
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}>
                <Icon name="truck" style={{ width: "16px", height: "16px" }} />
                <span>Orders</span>
              </span>
              <span
                style={{
                  fontSize: "0.72rem",
                  fontWeight: 800,
                  padding: "2px 8px",
                  borderRadius: "999px",
                  background: section === "orders" ? "#111111" : "rgba(232,201,159,0.16)",
                  color: "#E8C99F",
                }}
              >
                {orders.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSection("users");
                setMobileMenuOpen(false);
                loadUsersAndVisits();
              }}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "10px",
                padding: "11px 14px",
                borderRadius: "10px",
                border: "none",
                background: section === "users" ? "#E8C99F" : "transparent",
                color: section === "users" ? "#111111" : "rgba(255,255,255,0.84)",
                fontWeight: section === "users" ? 800 : 600,
                fontSize: "0.9rem",
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}>
                <Icon name="user" style={{ width: "16px", height: "16px" }} />
                <span>Users</span>
              </span>
              <span
                style={{
                  fontSize: "0.72rem",
                  fontWeight: 800,
                  padding: "2px 8px",
                  borderRadius: "999px",
                  background: section === "users" ? "#111111" : "rgba(232,201,159,0.16)",
                  color: "#E8C99F",
                }}
              >
                {siteUsers.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSection("home");
                setHeroView("list");
                setClientView("list");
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
                background: section === "home" ? "#E8C99F" : "transparent",
                color: section === "home" ? "#111111" : "rgba(255,255,255,0.84)",
                fontWeight: section === "home" ? 800 : 600,
                fontSize: "0.9rem",
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}>
                <Icon name="eye" style={{ width: "16px", height: "16px" }} />
                <span>Home &amp; Clients</span>
              </span>
              <span
                style={{
                  fontSize: "0.72rem",
                  fontWeight: 800,
                  padding: "2px 8px",
                  borderRadius: "999px",
                  background: section === "home" ? "#111111" : "rgba(232,201,159,0.16)",
                  color: "#E8C99F",
                }}
              >
                {heroSlides.length + testimonials.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSection("newsletter");
                setMobileMenuOpen(false);
                loadSubscribers();
              }}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "10px",
                padding: "11px 14px",
                borderRadius: "10px",
                border: "none",
                background: section === "newsletter" ? "#E8C99F" : "transparent",
                color: section === "newsletter" ? "#111111" : "rgba(255,255,255,0.84)",
                fontWeight: section === "newsletter" ? 800 : 600,
                fontSize: "0.9rem",
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}>
                <Icon name="mail" style={{ width: "16px", height: "16px" }} />
                <span>Newsletter</span>
              </span>
              <span
                style={{
                  fontSize: "0.72rem",
                  fontWeight: 800,
                  padding: "2px 8px",
                  borderRadius: "999px",
                  background: section === "newsletter" ? "#111111" : "rgba(232,201,159,0.16)",
                  color: "#E8C99F",
                }}
              >
                {subscribers.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSection("issues");
                setMobileMenuOpen(false);
                loadIssues();
              }}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "10px",
                padding: "11px 14px",
                borderRadius: "10px",
                border: "none",
                background: section === "issues" ? "#E8C99F" : "transparent",
                color: section === "issues" ? "#111111" : "rgba(255,255,255,0.84)",
                fontWeight: section === "issues" ? 800 : 600,
                fontSize: "0.9rem",
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}>
                <Icon name="phone" style={{ width: "16px", height: "16px" }} />
                <span>Contact Issues</span>
              </span>
              <span
                style={{
                  fontSize: "0.72rem",
                  fontWeight: 800,
                  padding: "2px 8px",
                  borderRadius: "999px",
                  background: section === "issues" ? "#111111" : "rgba(232,201,159,0.16)",
                  color: "#E8C99F",
                }}
              >
                {issues.length}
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
                    : section === "orders"
                      ? "Manage Orders"
                      : section === "users"
                        ? "Users & Website Traffic"
                        : section === "home"
                          ? "Manage Home & Client Reviews"
                          : section === "newsletter"
                            ? "Newsletter Subscribers"
                            : section === "issues"
                              ? "Contact Page Issues"
                              : "Store Dashboard"}
              </h1>
              <p style={{ fontSize: "0.8rem", color: "#5c5852", margin: "2px 0 0" }}>
                {section === "categories"
                  ? "Add, edit, and delete navbar & collection categories"
                  : section === "products"
                    ? "Add, edit, and delete storefront products by database category"
                    : section === "orders"
                      ? "Inspect customer orders, items ordered, and update order status"
                      : section === "users"
                        ? "Registered user details and live website visitors"
                        : section === "home"
                          ? "Customize Hero images/slides and Client Testimonials CRUD"
                          : section === "newsletter"
                            ? "Emails collected from the Stay in Style newsletter bar"
                            : section === "issues"
                              ? "Track and resolve customer support issues from Contact Us"
                              : "SHK ENTERPRISES users, traffic, and live store overview"}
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
          ) : section === "orders" ? (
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
                {ordersSource === "supabase" ? "Supabase DB" : "Local Store"}
              </span>
              {selectedOrder ? (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedOrder(null);
                    setOrderFeedback(null);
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
                  <span>← Back to Orders</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={loadOrders}
                  disabled={ordersLoading}
                  className="btn-champagne"
                  style={{ padding: "8px 16px", fontSize: "0.82rem" }}
                >
                  <span>{ordersLoading ? "Refreshing..." : "Refresh Orders"}</span>
                </button>
              )}
            </div>
          ) : section === "users" ? (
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
                {usersSource === "supabase" ? "Supabase DB" : "Local Store"}
              </span>
              <button
                type="button"
                onClick={loadUsersAndVisits}
                disabled={usersLoading}
                className="btn-champagne"
                style={{ padding: "8px 16px", fontSize: "0.82rem" }}
              >
                <span>{usersLoading ? "Refreshing..." : "Refresh"}</span>
              </button>
            </div>
          ) : section === "home" ? (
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
                {(homeSubTab === "hero" ? heroSource : clientSource) === "supabase"
                  ? "Supabase DB"
                  : "Local Store"}
              </span>
              {homeSubTab === "hero" ? null : clientView === "list" ? (
                <button
                  type="button"
                  onClick={openAddClientReview}
                  className="btn-champagne"
                  style={{ padding: "8px 16px", fontSize: "0.82rem" }}
                >
                  <Icon name="plus" style={{ width: "14px", height: "14px" }} />
                  <span>Add Client Review</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    resetClientForm();
                    setClientView("list");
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
                  <span>← Back to Reviews</span>
                </button>
              )}
            </div>
          ) : section === "newsletter" ? (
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
                {subsSource === "supabase" ? "Supabase DB" : "Local Store"}
              </span>
              <button
                type="button"
                onClick={loadSubscribers}
                disabled={subsLoading}
                className="btn-champagne"
                style={{ padding: "8px 16px", fontSize: "0.82rem" }}
              >
                <span>{subsLoading ? "Refreshing..." : "Refresh"}</span>
              </button>
            </div>
          ) : section === "issues" ? (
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
                {issuesSource === "supabase" ? "Supabase DB" : "Local Store"}
              </span>
              <button
                type="button"
                onClick={loadIssues}
                disabled={issuesLoading}
                className="btn-champagne"
                style={{ padding: "8px 16px", fontSize: "0.82rem" }}
              >
                <span>{issuesLoading ? "Refreshing..." : "Refresh"}</span>
              </button>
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
              Live Store &amp; Visitor Overview
            </span>
          )}
        </header>

        {section === "dashboard" ? (
          <main style={{ padding: "24px clamp(16px, 3vw, 32px) 48px", display: "grid", gap: "24px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(200px, 100%), 1fr))", gap: "16px" }}>
              {[
                {
                  label: "Registered Users",
                  value: String(siteUsers.length),
                  change: `${siteUsers.filter((u) => u.role === "customer").length} customers registered`,
                },
                {
                  label: "Website Visits",
                  value: String(visitSummary.totalVisits),
                  change: `${visitSummary.uniqueVisitors} unique · ${visitSummary.registeredVisits} signed-in`,
                },
                {
                  label: "Total Orders",
                  value: String(orders.length),
                  change: `${pendingOrdersCount} pending / processing`,
                },
                {
                  label: "Live Store Revenue",
                  value: `₹${liveRevenue.toLocaleString("en-IN")}`,
                  change: `${subscribers.length} subscribers · ${openIssuesCount} open issues`,
                },
              ].map((stat) => (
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

            {/* Live Users & Incoming Website Traffic Overview */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(300px, 100%), 1fr))", gap: "20px" }}>
              <section
                style={{
                  background: "#F7F4EF",
                  borderRadius: "18px",
                  padding: "22px",
                  border: "1px solid rgba(17,17,17,0.08)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", marginBottom: "14px", flexWrap: "wrap" }}>
                  <div>
                    <h2 style={{ fontSize: "1.08rem", fontWeight: 800, margin: 0, color: "#111111" }}>
                      Recent Website Visitors
                    </h2>
                    <p style={{ fontSize: "0.78rem", color: "#5c5852", margin: "2px 0 0" }}>
                      Who is arriving on the storefront &amp; pages viewed
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSection("users");
                      loadUsersAndVisits();
                    }}
                    style={{
                      padding: "6px 12px",
                      borderRadius: "999px",
                      border: "1px solid rgba(17,17,17,0.16)",
                      background: "#FFFFFF",
                      color: "#111111",
                      fontSize: "0.76rem",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    View Traffic →
                  </button>
                </div>

                {siteVisits.length === 0 ? (
                  <div style={{ background: "#FFFFFF", borderRadius: "12px", padding: "18px", fontSize: "0.84rem", color: "#5c5852", textAlign: "center" }}>
                    No storefront visits recorded yet. Visits appear automatically as users browse the website.
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    {siteVisits.slice(0, 5).map((v) => (
                      <div
                        key={v.id}
                        style={{
                          background: "#FFFFFF",
                          borderRadius: "12px",
                          padding: "10px 12px",
                          border: "1px solid rgba(17,17,17,0.07)",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: "10px",
                        }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: "0.84rem", fontWeight: 700, color: "#111111", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {v.user_name || v.user_email || `Guest (${v.visitor_id.slice(0, 10)})`}
                          </div>
                          <div style={{ fontSize: "0.74rem", color: "#5c5852" }}>
                            Page: <code>{v.path}</code> · {v.device}
                          </div>
                        </div>
                        <span
                          style={{
                            fontSize: "0.68rem",
                            fontWeight: 800,
                            padding: "2px 8px",
                            borderRadius: "999px",
                            background: v.visitor_type === "Registered" ? "#111111" : "#F7F4EF",
                            color: v.visitor_type === "Registered" ? "#E8C99F" : "#111111",
                            border: "1px solid rgba(17,17,17,0.12)",
                            flexShrink: 0,
                          }}
                        >
                          {v.visitor_type}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section
                style={{
                  background: "#F7F4EF",
                  borderRadius: "18px",
                  padding: "22px",
                  border: "1px solid rgba(17,17,17,0.08)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", marginBottom: "14px", flexWrap: "wrap" }}>
                  <div>
                    <h2 style={{ fontSize: "1.08rem", fontWeight: 800, margin: 0, color: "#111111" }}>
                      Registered Users
                    </h2>
                    <p style={{ fontSize: "0.78rem", color: "#5c5852", margin: "2px 0 0" }}>
                      Customer accounts &amp; order activity
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSection("users");
                      loadUsersAndVisits();
                    }}
                    style={{
                      padding: "6px 12px",
                      borderRadius: "999px",
                      border: "1px solid rgba(17,17,17,0.16)",
                      background: "#FFFFFF",
                      color: "#111111",
                      fontSize: "0.76rem",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    All Users →
                  </button>
                </div>

                {siteUsers.length === 0 ? (
                  <div style={{ background: "#FFFFFF", borderRadius: "12px", padding: "18px", fontSize: "0.84rem", color: "#5c5852", textAlign: "center" }}>
                    No registered users found yet.
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    {siteUsers.slice(0, 5).map((u) => (
                      <div
                        key={u.id}
                        style={{
                          background: "#FFFFFF",
                          borderRadius: "12px",
                          padding: "10px 12px",
                          border: "1px solid rgba(17,17,17,0.07)",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: "10px",
                        }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: "0.84rem", fontWeight: 700, color: "#111111", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {u.name}
                          </div>
                          <div style={{ fontSize: "0.74rem", color: "#5c5852", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {u.email}{u.phone ? ` · ${u.phone}` : ""}
                          </div>
                        </div>
                        <div style={{ textAlign: "right", flexShrink: 0 }}>
                          <div style={{ fontSize: "0.76rem", fontWeight: 800, color: "#111111" }}>
                            {u.ordersCount} orders
                          </div>
                          <div style={{ fontSize: "0.72rem", color: "#8a6d43", fontWeight: 700 }}>
                            ₹{Number(u.totalSpend || 0).toLocaleString("en-IN")}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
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
                      Last 7 days live order sales
                    </p>
                  </div>
                  <span style={{ fontSize: "0.84rem", fontWeight: 800, color: "#111111" }}>
                    ₹{weeklyRevenueTotal.toLocaleString("en-IN")}
                  </span>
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
                  {weeklySalesData.map((bar) => (
                    <div
                      key={bar.key}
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
                        title={`${bar.day} (${bar.key}): ₹${bar.amount.toLocaleString("en-IN")}`}
                        style={{
                          width: "100%",
                          maxWidth: "36px",
                          height: `${bar.percent}%`,
                          background: bar.isPeak
                            ? "#E8C99F"
                            : bar.amount > 0
                              ? "#111111"
                              : "rgba(17,17,17,0.12)",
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
                  Live ordered garments from store database
                </p>

                {topSellingStyles.length === 0 ? (
                  <div
                    style={{
                      background: "#FFFFFF",
                      borderRadius: "12px",
                      padding: "22px 16px",
                      border: "1px solid rgba(17,17,17,0.07)",
                      textAlign: "center",
                      fontSize: "0.84rem",
                      color: "#5c5852",
                    }}
                  >
                    No product sales recorded yet. Ordered garments will rank here automatically.
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    {topSellingStyles.map((item) => (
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
                            {item.category} · {item.sold} {item.sold === 1 ? "unit" : "units"}
                          </div>
                        </div>
                        <strong style={{ fontSize: "0.88rem", color: "#111111", flexShrink: 0 }}>
                          ₹{item.revenue.toLocaleString("en-IN")}
                        </strong>
                      </div>
                    ))}
                  </div>
                )}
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
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", flexWrap: "wrap", marginBottom: "16px" }}>
                <div>
                  <h2 style={{ fontSize: "1.08rem", fontWeight: 800, margin: "0 0 4px", color: "#111111" }}>
                    Recent Orders
                  </h2>
                  <p style={{ fontSize: "0.78rem", color: "#5c5852", margin: 0 }}>
                    {orders.length > 0 ? "Latest live customer orders" : "Latest storefront orders summary"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSection("orders");
                    setSelectedOrder(null);
                    loadOrders();
                  }}
                  style={{
                    padding: "8px 14px",
                    borderRadius: "999px",
                    border: "1px solid rgba(17,17,17,0.16)",
                    background: "#FFFFFF",
                    color: "#111111",
                    fontSize: "0.78rem",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Manage All Orders →
                </button>
              </div>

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
                    {orders.length > 0 ? (
                      orders.slice(0, 6).map((ord) => {
                        const itemSummary =
                          ord.items && ord.items.length > 0
                            ? ord.items.map((it) => `${it.title} × ${it.quantity}`).join(", ")
                            : "Clothing Order";
                        return (
                          <tr
                            key={ord.order_number}
                            onClick={() => {
                              setSection("orders");
                              openOrderDetail(ord);
                            }}
                            style={{ borderBottom: "1px solid rgba(17,17,17,0.07)", cursor: "pointer" }}
                          >
                            <td style={{ padding: "12px 14px", fontWeight: 700, color: "#111111", whiteSpace: "nowrap" }}>
                              #{ord.order_number}
                            </td>
                            <td style={{ padding: "12px 14px" }}>
                              <div style={{ fontWeight: 600, color: "#111111" }}>{ord.customer_name}</div>
                              <div style={{ fontSize: "0.74rem", color: "#5c5852" }}>
                                {ord.customer_email} · {ord.city}
                              </div>
                            </td>
                            <td style={{ padding: "12px 14px", color: "#5c5852" }}>{itemSummary}</td>
                            <td style={{ padding: "12px 14px", fontWeight: 600, color: "#111111" }}>
                              {(ord.payment_method || "upi").toUpperCase()}
                            </td>
                            <td style={{ padding: "12px 14px", fontWeight: 700, color: "#111111", whiteSpace: "nowrap" }}>
                              ₹{Number(ord.total || 0).toLocaleString("en-IN")}
                            </td>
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
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={6} style={{ padding: "22px 14px", textAlign: "center", color: "#5c5852" }}>
                          No customer orders placed yet.
                        </td>
                      </tr>
                    )}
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
        ) : section === "products" ? (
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
        ) : section === "orders" ? (
          <main style={{ padding: "20px clamp(14px, 3vw, 32px) 48px", maxWidth: "1020px" }}>
            {selectedOrder ? (
              <section
                style={{
                  background: "#F7F4EF",
                  borderRadius: "18px",
                  padding: "clamp(18px, 3vw, 26px)",
                  border: "1px solid rgba(17,17,17,0.08)",
                  display: "grid",
                  gap: "18px",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                      <h2 style={{ fontSize: "1.22rem", fontWeight: 800, margin: 0, color: "#111111" }}>
                        Order #{selectedOrder.order_number}
                      </h2>
                      <span
                        style={{
                          ...getStatusBadgeStyle(selectedOrder.status),
                          padding: "4px 11px",
                          borderRadius: "999px",
                          fontSize: "0.74rem",
                          fontWeight: 800,
                        }}
                      >
                        {selectedOrder.status}
                      </span>
                    </div>
                    <p style={{ fontSize: "0.78rem", color: "#5c5852", margin: "4px 0 0" }}>
                      Placed on{" "}
                      {new Date(selectedOrder.created_at).toLocaleString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedOrder(null);
                      setOrderFeedback(null);
                    }}
                    style={{
                      background: "#FFFFFF",
                      border: "1px solid rgba(17,17,17,0.14)",
                      borderRadius: "8px",
                      padding: "7px 14px",
                      color: "#111111",
                      fontSize: "0.8rem",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    ← Back
                  </button>
                </div>

                {orderFeedback && (
                  <div
                    style={{
                      background: orderFeedback.type === "ok" ? "#ecfdf5" : "#fef2f2",
                      border: `1px solid ${orderFeedback.type === "ok" ? "#a7f3d0" : "#fecaca"}`,
                      color: orderFeedback.type === "ok" ? "#065f46" : "#b91c1c",
                      padding: "10px 12px",
                      borderRadius: "10px",
                      fontSize: "0.82rem",
                      fontWeight: 600,
                    }}
                  >
                    {orderFeedback.text}
                  </div>
                )}

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(260px, 100%), 1fr))", gap: "16px" }}>
                  {/* Customer Info Card */}
                  <div style={{ background: "#FFFFFF", padding: "16px", borderRadius: "14px", border: "1px solid rgba(17,17,17,0.08)" }}>
                    <div style={{ fontSize: "0.72rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em", color: "#8a6d43", marginBottom: "8px" }}>
                      Customer Details
                    </div>
                    <div style={{ fontSize: "0.98rem", fontWeight: 800, color: "#111111", marginBottom: "4px" }}>
                      {selectedOrder.customer_name}
                    </div>
                    <div style={{ fontSize: "0.82rem", color: "#5c5852", marginBottom: "3px" }}>
                      Email: <strong style={{ color: "#111111" }}>{selectedOrder.customer_email}</strong>
                    </div>
                    <div style={{ fontSize: "0.82rem", color: "#5c5852", marginBottom: "3px" }}>
                      Phone: <strong style={{ color: "#111111" }}>{selectedOrder.customer_phone}</strong>
                    </div>
                    <div style={{ fontSize: "0.78rem", color: "#5c5852", marginTop: "8px", paddingTop: "8px", borderTop: "1px solid rgba(17,17,17,0.06)" }}>
                      Account:{" "}
                      <strong style={{ color: "#111111" }}>
                        {selectedOrder.user_id ? `Registered User (${selectedOrder.user_id.slice(0, 8)}...)` : "Guest Checkout"}
                      </strong>
                    </div>
                  </div>

                  {/* Shipping & Payment Card */}
                  <div style={{ background: "#FFFFFF", padding: "16px", borderRadius: "14px", border: "1px solid rgba(17,17,17,0.08)" }}>
                    <div style={{ fontSize: "0.72rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em", color: "#8a6d43", marginBottom: "8px" }}>
                      Shipping &amp; Payment
                    </div>
                    <div style={{ fontSize: "0.84rem", color: "#111111", fontWeight: 600, lineHeight: 1.5, marginBottom: "8px" }}>
                      {selectedOrder.address}, {selectedOrder.city}, {selectedOrder.state} — {selectedOrder.pincode}
                    </div>
                    <div style={{ fontSize: "0.8rem", color: "#5c5852" }}>
                      Payment: <strong style={{ color: "#111111" }}>{selectedOrder.payment_method.toUpperCase()}</strong>
                      {" · "}
                      Delivery:{" "}
                      <strong style={{ color: "#111111" }}>
                        {selectedOrder.delivery_method === "express" ? "Express Air" : "Standard"}
                      </strong>
                    </div>
                    <div style={{ fontSize: "0.88rem", color: "#111111", fontWeight: 800, marginTop: "8px", paddingTop: "8px", borderTop: "1px solid rgba(17,17,17,0.06)" }}>
                      Total Paid: ₹{Number(selectedOrder.total || 0).toLocaleString("en-IN")}
                    </div>
                  </div>
                </div>

                {/* Ordered Items */}
                <div style={{ background: "#FFFFFF", padding: "16px", borderRadius: "14px", border: "1px solid rgba(17,17,17,0.08)" }}>
                  <div style={{ fontSize: "0.72rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em", color: "#8a6d43", marginBottom: "10px" }}>
                    Ordered Items ({(selectedOrder.items || []).length})
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    {(selectedOrder.items || []).map((it, idx) => (
                      <div
                        key={idx}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "12px",
                          background: "#F7F4EF",
                          padding: "10px 12px",
                          borderRadius: "10px",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0 }}>
                          <img
                            src={it.image || "/images/polo-street-editorial.jpeg"}
                            alt={it.title}
                            style={{ width: "44px", height: "44px", borderRadius: "8px", objectFit: "cover", objectPosition: "top center", flexShrink: 0 }}
                          />
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: "0.88rem", fontWeight: 700, color: "#111111" }}>{it.title}</div>
                            <div style={{ fontSize: "0.76rem", color: "#5c5852" }}>
                              ₹{Number(it.price || 0).toLocaleString("en-IN")} × {it.quantity}
                              {it.size ? ` · ${it.size}` : ""}
                            </div>
                          </div>
                        </div>
                        <strong style={{ fontSize: "0.9rem", color: "#111111", flexShrink: 0 }}>
                          ₹{(Number(it.price || 0) * Number(it.quantity || 1)).toLocaleString("en-IN")}
                        </strong>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Status Update Form */}
                <form
                  onSubmit={handleSaveOrderUpdate}
                  style={{
                    background: "#FFFFFF",
                    padding: "18px",
                    borderRadius: "14px",
                    border: "1px solid rgba(17,17,17,0.08)",
                    display: "flex",
                    flexDirection: "column",
                    gap: "14px",
                  }}
                >
                  <div style={{ fontSize: "0.94rem", fontWeight: 800, color: "#111111" }}>
                    Update Fulfillment Status
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(210px, 100%), 1fr))", gap: "12px" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, marginBottom: "5px" }}>
                        Order Status *
                      </label>
                      <select
                        value={orderStatusDraft}
                        onChange={(e) => setOrderStatusDraft(e.target.value)}
                        style={{
                          width: "100%",
                          padding: "10px 12px",
                          borderRadius: "10px",
                          border: "1px solid rgba(17,17,17,0.16)",
                          background: "#FFFFFF",
                          color: "#111111",
                          fontWeight: 700,
                        }}
                      >
                        {ORDER_STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, marginBottom: "5px" }}>
                        Tracking Number (Optional)
                      </label>
                      <input
                        type="text"
                        value={orderTrackingDraft}
                        onChange={(e) => setOrderTrackingDraft(e.target.value)}
                        placeholder="e.g. BLUEDART-8839201"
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
                      Admin Notes (Optional)
                    </label>
                    <input
                      type="text"
                      value={orderNotesDraft}
                      onChange={(e) => setOrderNotesDraft(e.target.value)}
                      placeholder="Packing note or courier update"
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

                  <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center" }}>
                    <button
                      type="submit"
                      disabled={orderUpdatingId === (selectedOrder.id || selectedOrder.order_number)}
                      className="btn-champagne"
                      style={{ padding: "11px 22px" }}
                    >
                      <span>
                        {orderUpdatingId === (selectedOrder.id || selectedOrder.order_number)
                          ? "Updating..."
                          : "Save Order Status"}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteOrder(selectedOrder)}
                      disabled={orderUpdatingId === (selectedOrder.id || selectedOrder.order_number)}
                      className="admin-cat-btn-delete"
                    >
                      Delete Order
                    </button>
                  </div>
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
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", marginBottom: "14px", flexWrap: "wrap" }}>
                  <div>
                    <h2 style={{ fontSize: "1.12rem", fontWeight: 800, margin: 0, color: "#111111" }}>
                      Customer Orders ({orders.length})
                    </h2>
                    <p style={{ fontSize: "0.78rem", color: "#5c5852", margin: "2px 0 0" }}>
                      Review who placed each order, items ordered, and update order status for the customer dashboard
                    </p>
                  </div>
                </div>

                {/* Status Filter & Search */}
                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
                  <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                    {["All", ...ORDER_STATUS_OPTIONS].map((st) => {
                      const active = orderStatusFilter === st;
                      const count =
                        st === "All"
                          ? orders.length
                          : orders.filter((o) => o.status.toLowerCase() === st.toLowerCase()).length;
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setOrderStatusFilter(st)}
                          style={{
                            padding: "6px 12px",
                            borderRadius: "999px",
                            border: active ? "1px solid #111111" : "1px solid rgba(17,17,17,0.14)",
                            background: active ? "#111111" : "#FFFFFF",
                            color: active ? "#E8C99F" : "#111111",
                            fontSize: "0.76rem",
                            fontWeight: 700,
                            cursor: "pointer",
                          }}
                        >
                          {st} ({count})
                        </button>
                      );
                    })}
                  </div>

                  <input
                    type="search"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Search order ID, user, phone..."
                    style={{
                      flex: "1 1 210px",
                      maxWidth: "280px",
                      padding: "8px 12px",
                      borderRadius: "999px",
                      border: "1px solid rgba(17,17,17,0.16)",
                      background: "#FFFFFF",
                      fontSize: "0.82rem",
                    }}
                  />
                </div>

                {orderFeedback && (
                  <div
                    style={{
                      background: orderFeedback.type === "ok" ? "#ecfdf5" : "#fef2f2",
                      border: `1px solid ${orderFeedback.type === "ok" ? "#a7f3d0" : "#fecaca"}`,
                      color: orderFeedback.type === "ok" ? "#065f46" : "#b91c1c",
                      padding: "10px 12px",
                      borderRadius: "10px",
                      fontSize: "0.82rem",
                      fontWeight: 600,
                      marginBottom: "14px",
                    }}
                  >
                    {orderFeedback.text}
                  </div>
                )}

                {ordersLoading ? (
                  <div style={{ padding: "28px 0", textAlign: "center", color: "#5c5852" }}>
                    Loading customer orders...
                  </div>
                ) : filteredOrders.length === 0 ? (
                  <div style={{ background: "#FFFFFF", borderRadius: "12px", padding: "32px 18px", textAlign: "center", color: "#5c5852" }}>
                    <p style={{ margin: 0, fontWeight: 600 }}>
                      {orders.length === 0
                        ? "No customer orders placed yet."
                        : "No orders match the current filter."}
                    </p>
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    {filteredOrders.map((ord) => {
                      const ordKey = ord.id || ord.order_number;
                      const firstItemImg = ord.items?.[0]?.image || "/images/polo-street-editorial.jpeg";
                      const itemsText =
                        ord.items && ord.items.length > 0
                          ? ord.items.map((it) => `${it.title} × ${it.quantity}`).join(", ")
                          : "Clothing item";
                      const dateStr = new Date(ord.created_at).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      });

                      return (
                        <div key={ordKey} className="admin-cat-row" style={{ alignItems: "flex-start" }}>
                          <div className="admin-cat-info" style={{ alignItems: "flex-start" }}>
                            <img
                              src={firstItemImg}
                              alt={ord.order_number}
                              className="admin-cat-thumb"
                            />
                            <div style={{ minWidth: 0, flex: 1 }}>
                              <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", marginBottom: "4px" }}>
                                <strong style={{ fontSize: "0.96rem", color: "#111111" }}>#{ord.order_number}</strong>
                                <span
                                  style={{
                                    ...getStatusBadgeStyle(ord.status),
                                    fontSize: "0.68rem",
                                    fontWeight: 800,
                                    padding: "2px 9px",
                                    borderRadius: "999px",
                                  }}
                                >
                                  {ord.status}
                                </span>
                                <span style={{ fontSize: "0.74rem", color: "#5c5852" }}>
                                  {dateStr} · ₹{Number(ord.total || 0).toLocaleString("en-IN")} ({ord.payment_method.toUpperCase()})
                                </span>
                              </div>

                              <div style={{ fontSize: "0.82rem", color: "#111111", fontWeight: 700, marginBottom: "2px" }}>
                                {ord.customer_name}{" "}
                                <span style={{ fontWeight: 500, color: "#5c5852" }}>
                                  ({ord.customer_email} · {ord.customer_phone})
                                </span>
                              </div>

                              <div style={{ fontSize: "0.78rem", color: "#5c5852", wordBreak: "break-word", marginBottom: "2px" }}>
                                Items: <strong style={{ color: "#111111" }}>{itemsText}</strong>
                              </div>

                              <div style={{ fontSize: "0.74rem", color: "#5c5852" }}>
                                Ship to: {ord.address}, {ord.city}, {ord.state} {ord.pincode}
                                {ord.tracking_number ? ` · Tracking: ${ord.tracking_number}` : ""}
                              </div>
                            </div>
                          </div>

                          <div className="admin-cat-actions" style={{ flexWrap: "wrap" }}>
                            <select
                              aria-label={`Status for ${ord.order_number}`}
                              value={ord.status}
                              disabled={orderUpdatingId === ordKey}
                              onChange={(e) => handleQuickStatusChange(ord, e.target.value)}
                              style={{
                                padding: "7px 10px",
                                borderRadius: "9px",
                                border: "1px solid rgba(17,17,17,0.18)",
                                background: "#FFFFFF",
                                color: "#111111",
                                fontSize: "0.78rem",
                                fontWeight: 700,
                                cursor: "pointer",
                              }}
                            >
                              {ORDER_STATUS_OPTIONS.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>

                            <button
                              type="button"
                              onClick={() => openOrderDetail(ord)}
                              className="admin-cat-btn-edit"
                            >
                              Details
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}
          </main>
        ) : section === "users" ? (
          <main style={{ padding: "20px clamp(14px, 3vw, 32px) 48px", maxWidth: "1060px", display: "grid", gap: "20px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(180px, 100%), 1fr))", gap: "14px" }}>
              {[
                { label: "Total Website Visits", value: visitSummary.totalVisits },
                { label: "Unique Visitors", value: visitSummary.uniqueVisitors },
                { label: "Signed-In Visits", value: visitSummary.registeredVisits },
                { label: "Guest Visits", value: visitSummary.guestVisits },
              ].map((m) => (
                <div key={m.label} style={{ background: "#F7F4EF", padding: "16px", borderRadius: "14px", border: "1px solid rgba(17,17,17,0.08)" }}>
                  <div style={{ fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", color: "#5c5852" }}>{m.label}</div>
                  <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "#111111", marginTop: "6px" }}>{m.value}</div>
                </div>
              ))}
            </div>

            {/* Incoming Website Traffic & Page Visits */}
            <section style={{ background: "#F7F4EF", borderRadius: "18px", padding: "clamp(16px, 3vw, 24px)", border: "1px solid rgba(17,17,17,0.08)" }}>
              <h2 style={{ fontSize: "1.12rem", fontWeight: 800, margin: "0 0 4px", color: "#111111" }}>
                Website Visitors Log ({siteVisits.length})
              </h2>
              <p style={{ fontSize: "0.78rem", color: "#5c5852", margin: "0 0 14px" }}>
                Live arrivals on the storefront showing registered users &amp; guest visitors
              </p>

              {visitSummary.topPages.length > 0 && (
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "14px" }}>
                  {visitSummary.topPages.map((tp) => (
                    <span
                      key={tp.path}
                      style={{
                        background: "#FFFFFF",
                        border: "1px solid rgba(17,17,17,0.1)",
                        borderRadius: "999px",
                        padding: "4px 10px",
                        fontSize: "0.74rem",
                        fontWeight: 700,
                      }}
                    >
                      <code>{tp.path}</code> · {tp.count} views
                    </span>
                  ))}
                </div>
              )}

              {siteVisits.length === 0 ? (
                <div style={{ background: "#FFFFFF", borderRadius: "12px", padding: "24px", textAlign: "center", color: "#5c5852" }}>
                  No storefront visits logged yet.
                </div>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.82rem", background: "#FFFFFF", borderRadius: "12px", overflow: "hidden" }}>
                    <thead>
                      <tr style={{ background: "#111111", color: "#E8C99F", textAlign: "left" }}>
                        <th style={{ padding: "10px 12px" }}>Visitor</th>
                        <th style={{ padding: "10px 12px" }}>Type</th>
                        <th style={{ padding: "10px 12px" }}>Page Visited</th>
                        <th style={{ padding: "10px 12px" }}>Device</th>
                        <th style={{ padding: "10px 12px" }}>Time</th>
                      </tr>
                    </thead>
                    <tbody>
                      {siteVisits.slice(0, 40).map((v) => (
                        <tr key={v.id} style={{ borderBottom: "1px solid rgba(17,17,17,0.06)" }}>
                          <td style={{ padding: "10px 12px" }}>
                            <div style={{ fontWeight: 700, color: "#111111" }}>
                              {v.user_name || v.visitor_id.slice(0, 14)}
                            </div>
                            {v.user_email && (
                              <div style={{ fontSize: "0.72rem", color: "#5c5852" }}>{v.user_email}</div>
                            )}
                          </td>
                          <td style={{ padding: "10px 12px" }}>
                            <span
                              style={{
                                fontSize: "0.7rem",
                                fontWeight: 800,
                                padding: "2px 8px",
                                borderRadius: "999px",
                                background: v.visitor_type === "Registered" ? "#111111" : "#F7F4EF",
                                color: v.visitor_type === "Registered" ? "#E8C99F" : "#111111",
                              }}
                            >
                              {v.visitor_type}
                            </span>
                          </td>
                          <td style={{ padding: "10px 12px" }}>
                            <code>{v.path}</code>
                          </td>
                          <td style={{ padding: "10px 12px", color: "#5c5852" }}>{v.device}</td>
                          <td style={{ padding: "10px 12px", color: "#5c5852", whiteSpace: "nowrap" }}>
                            {new Date(v.created_at).toLocaleString("en-IN", {
                              day: "numeric",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </main>
        ) : section === "home" ? (
          <main style={{ padding: "20px clamp(14px, 3vw, 32px) 48px", maxWidth: "980px" }}>
            <div style={{ display: "flex", gap: "10px", marginBottom: "18px", flexWrap: "wrap" }}>
              <button
                type="button"
                onClick={() => {
                  setHomeSubTab("hero");
                }}
                style={{
                  padding: "9px 18px",
                  borderRadius: "999px",
                  border: "1px solid rgba(17,17,17,0.16)",
                  background: homeSubTab === "hero" ? "#111111" : "#F7F4EF",
                  color: homeSubTab === "hero" ? "#E8C99F" : "#111111",
                  fontWeight: 800,
                  fontSize: "0.84rem",
                  cursor: "pointer",
                }}
              >
                Hero Image
              </button>
              <button
                type="button"
                onClick={() => {
                  setHomeSubTab("clients");
                  setClientView("list");
                }}
                style={{
                  padding: "9px 18px",
                  borderRadius: "999px",
                  border: "1px solid rgba(17,17,17,0.16)",
                  background: homeSubTab === "clients" ? "#111111" : "#F7F4EF",
                  color: homeSubTab === "clients" ? "#E8C99F" : "#111111",
                  fontWeight: 800,
                  fontSize: "0.84rem",
                  cursor: "pointer",
                }}
              >
                Client Section Reviews ({testimonials.length})
              </button>
            </div>

            {homeSubTab === "hero" ? (
              <section
                style={{
                  background: "#F7F4EF",
                  borderRadius: "18px",
                  padding: "clamp(18px, 3vw, 26px)",
                  border: "1px solid rgba(17,17,17,0.08)",
                  display: "grid",
                  gap: "20px",
                }}
              >
                <div>
                  <h2 style={{ fontSize: "1.14rem", fontWeight: 800, margin: 0, color: "#111111" }}>
                    Homepage Hero Image
                  </h2>
                  <p style={{ fontSize: "0.8rem", color: "#5c5852", margin: "4px 0 0" }}>
                    Preview your existing homepage hero image and upload a new image to replace it.
                  </p>
                </div>

                {heroFeedback && (
                  <div
                    style={{
                      background: heroFeedback.type === "ok" ? "#ecfdf5" : "#fef2f2",
                      border: `1px solid ${heroFeedback.type === "ok" ? "#a7f3d0" : "#fecaca"}`,
                      color: heroFeedback.type === "ok" ? "#065f46" : "#b91c1c",
                      padding: "10px 12px",
                      borderRadius: "10px",
                      fontSize: "0.82rem",
                      fontWeight: 600,
                    }}
                  >
                    {heroFeedback.text}
                  </div>
                )}

                {heroLoading ? (
                  <div style={{ padding: "24px 0", textAlign: "center", color: "#5c5852" }}>
                    Loading current hero image...
                  </div>
                ) : (
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(min(280px, 100%), 1fr))",
                      gap: "20px",
                      alignItems: "start",
                    }}
                  >
                    {/* Existing Hero Image Preview */}
                    <div
                      style={{
                        background: "#FFFFFF",
                        borderRadius: "14px",
                        padding: "14px",
                        border: "1px solid rgba(17,17,17,0.08)",
                      }}
                    >
                      <div style={{ fontSize: "0.74rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em", color: "#8a6d43", marginBottom: "10px" }}>
                        Current Hero Preview
                      </div>
                      <div
                        style={{
                          position: "relative",
                          borderRadius: "12px",
                          overflow: "hidden",
                          background: "#111111",
                          aspectRatio: "16 / 10",
                        }}
                      >
                        {heroImage ? (
                          <img
                            src={heroImage}
                            alt={heroTitle || "Homepage Hero"}
                            style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top center" }}
                          />
                        ) : (
                          <div
                            style={{
                              width: "100%",
                              height: "100%",
                              display: "grid",
                              placeItems: "center",
                              color: "rgba(255,255,255,0.55)",
                              fontSize: "0.82rem",
                              fontWeight: 600,
                            }}
                          >
                            No hero image selected
                          </div>
                        )}
                        <div
                          style={{
                            position: "absolute",
                            inset: 0,
                            background: "linear-gradient(to top, rgba(17,17,17,0.78), rgba(17,17,17,0.12))",
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "flex-end",
                            padding: "16px",
                            color: "#FFFFFF",
                          }}
                        >
                          <span style={{ fontSize: "0.66rem", fontWeight: 700, letterSpacing: "0.14em", color: "#E8C99F" }}>
                            {heroBadge || "SHK ENTERPRISES"}
                          </span>
                          <strong style={{ fontSize: "1.08rem", marginTop: "4px" }}>
                            {heroTitle || "Wear Your Attitude"}
                          </strong>
                        </div>
                      </div>
                    </div>

                    {/* Replace Existing Hero Image Form */}
                    <form
                      onSubmit={handleSaveHeroSlide}
                      style={{
                        background: "#FFFFFF",
                        borderRadius: "14px",
                        padding: "16px",
                        border: "1px solid rgba(17,17,17,0.08)",
                        display: "flex",
                        flexDirection: "column",
                        gap: "12px",
                      }}
                    >
                      <ImageKitUpload
                        label="Replace Hero Image (ImageKit)"
                        folder="/hero"
                        accept="image/*"
                        currentUrl={heroImage}
                        onUploaded={(url) => setHeroImage(url)}
                        onRemove={() => setHeroImage("")}
                      />

                      <div>
                        <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, marginBottom: "5px" }}>
                          Top Kicker Badge
                        </label>
                        <input
                          type="text"
                          value={heroBadge}
                          onChange={(e) => setHeroBadge(e.target.value)}
                          placeholder="SHK ENTERPRISES"
                          style={{ width: "100%", padding: "10px 12px", borderRadius: "10px", border: "1px solid rgba(17,17,17,0.16)", background: "#FFFFFF", boxSizing: "border-box" }}
                        />
                      </div>

                      <div>
                        <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, marginBottom: "5px" }}>
                          Hero Headline *
                        </label>
                        <input
                          type="text"
                          required
                          value={heroTitle}
                          onChange={(e) => setHeroTitle(e.target.value)}
                          placeholder="Wear Your Attitude"
                          style={{ width: "100%", padding: "10px 12px", borderRadius: "10px", border: "1px solid rgba(17,17,17,0.16)", background: "#FFFFFF", boxSizing: "border-box" }}
                        />
                      </div>

                      <div>
                        <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, marginBottom: "5px" }}>
                          Subtitle
                        </label>
                        <input
                          type="text"
                          value={heroSubtitle}
                          onChange={(e) => setHeroSubtitle(e.target.value)}
                          placeholder="Upgrade your wardrobe with the latest trends and unmatched quality."
                          style={{ width: "100%", padding: "10px 12px", borderRadius: "10px", border: "1px solid rgba(17,17,17,0.16)", background: "#FFFFFF", boxSizing: "border-box" }}
                        />
                      </div>

                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                        <div>
                          <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, marginBottom: "5px" }}>
                            Button Text
                          </label>
                          <input
                            type="text"
                            value={heroCtaText}
                            onChange={(e) => setHeroCtaText(e.target.value)}
                            placeholder="Shop Now"
                            style={{ width: "100%", padding: "10px 12px", borderRadius: "10px", border: "1px solid rgba(17,17,17,0.16)", background: "#FFFFFF", boxSizing: "border-box" }}
                          />
                        </div>
                        <div>
                          <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, marginBottom: "5px" }}>
                            Button Link
                          </label>
                          <input
                            type="text"
                            value={heroCtaLink}
                            onChange={(e) => setHeroCtaLink(e.target.value)}
                            placeholder="/products"
                            style={{ width: "100%", padding: "10px 12px", borderRadius: "10px", border: "1px solid rgba(17,17,17,0.16)", background: "#FFFFFF", boxSizing: "border-box" }}
                          />
                        </div>
                      </div>

                      <button type="submit" disabled={heroSaving} className="btn-champagne" style={{ width: "100%", marginTop: "4px" }}>
                        <span>{heroSaving ? "Saving..." : "Save Hero Image"}</span>
                      </button>
                    </form>
                  </div>
                )}
              </section>
            ) : clientView === "form" ? (
              <section
                style={{
                  background: "#F7F4EF",
                  borderRadius: "18px",
                  padding: "clamp(18px, 3vw, 26px)",
                  border: "1px solid rgba(17,17,17,0.08)",
                  maxWidth: "600px",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", marginBottom: "12px", flexWrap: "wrap" }}>
                  <h2 style={{ fontSize: "1.18rem", fontWeight: 800, margin: 0, color: "#111111" }}>
                    {editingClientId ? "Edit Client Review" : "Add Client Review"}
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      resetClientForm();
                      setClientView("list");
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

                {clientFeedback && clientFeedback.type === "err" && (
                  <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", padding: "10px 12px", borderRadius: "10px", fontSize: "0.82rem", fontWeight: 600, marginBottom: "14px" }}>
                    {clientFeedback.text}
                  </div>
                )}

                <form onSubmit={handleSaveClientReview} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, marginBottom: "5px" }}>
                        Client Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        placeholder="e.g. Rohan Mehta"
                        style={{ width: "100%", padding: "10px 12px", borderRadius: "10px", border: "1px solid rgba(17,17,17,0.16)", background: "#FFFFFF", boxSizing: "border-box" }}
                      />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, marginBottom: "5px" }}>
                        Client Role
                      </label>
                      <input
                        type="text"
                        value={clientRole}
                        onChange={(e) => setClientRole(e.target.value)}
                        placeholder="Verified Buyer"
                        style={{ width: "100%", padding: "10px 12px", borderRadius: "10px", border: "1px solid rgba(17,17,17,0.16)", background: "#FFFFFF", boxSizing: "border-box" }}
                      />
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, marginBottom: "5px" }}>
                        Location
                      </label>
                      <input
                        type="text"
                        value={clientLocation}
                        onChange={(e) => setClientLocation(e.target.value)}
                        placeholder="Mumbai, Maharashtra"
                        style={{ width: "100%", padding: "10px 12px", borderRadius: "10px", border: "1px solid rgba(17,17,17,0.16)", background: "#FFFFFF", boxSizing: "border-box" }}
                      />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, marginBottom: "5px" }}>
                        Purchased Garment Badge
                      </label>
                      <input
                        type="text"
                        value={clientBadge}
                        onChange={(e) => setClientBadge(e.target.value)}
                        placeholder="Hackett White Oxford Shirt"
                        style={{ width: "100%", padding: "10px 12px", borderRadius: "10px", border: "1px solid rgba(17,17,17,0.16)", background: "#FFFFFF", boxSizing: "border-box" }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, marginBottom: "5px" }}>
                      Client Review Quote *
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={clientQuote}
                      onChange={(e) => setClientQuote(e.target.value)}
                      placeholder="Write the client testimonial..."
                      style={{ width: "100%", padding: "10px 12px", borderRadius: "10px", border: "1px solid rgba(17,17,17,0.16)", background: "#FFFFFF", boxSizing: "border-box", fontFamily: "inherit" }}
                    />
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 120px", gap: "12px" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, marginBottom: "5px" }}>
                        Star Rating
                      </label>
                      <select
                        value={clientStars}
                        onChange={(e) => setClientStars(e.target.value)}
                        style={{ width: "100%", padding: "10px 12px", borderRadius: "10px", border: "1px solid rgba(17,17,17,0.16)", background: "#FFFFFF", fontWeight: 700 }}
                      >
                        {[5, 4, 3, 2, 1].map((n) => (
                          <option key={n} value={String(n)}>
                            {n} Stars
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, marginBottom: "5px" }}>
                        Order
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={clientOrder}
                        onChange={(e) => setClientOrder(e.target.value)}
                        style={{ width: "100%", padding: "10px 12px", borderRadius: "10px", border: "1px solid rgba(17,17,17,0.16)", background: "#FFFFFF", boxSizing: "border-box" }}
                      />
                    </div>
                  </div>

                  <label style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "0.84rem", fontWeight: 600, cursor: "pointer" }}>
                    <input type="checkbox" checked={clientActive} onChange={(e) => setClientActive(e.target.checked)} />
                    <span>Show in Homepage Client Slider</span>
                  </label>

                  <button type="submit" disabled={clientSaving} className="btn-champagne" style={{ width: "100%" }}>
                    <span>{clientSaving ? "Saving..." : editingClientId ? "Update Review" : "Add Review"}</span>
                  </button>
                </form>
              </section>
            ) : (
              <section style={{ background: "#F7F4EF", borderRadius: "18px", padding: "clamp(16px, 3vw, 24px)", border: "1px solid rgba(17,17,17,0.08)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", marginBottom: "16px", flexWrap: "wrap" }}>
                  <div>
                    <h2 style={{ fontSize: "1.12rem", fontWeight: 800, margin: 0, color: "#111111" }}>
                      Client Testimonials ({testimonials.length})
                    </h2>
                    <p style={{ fontSize: "0.78rem", color: "#5c5852", margin: "2px 0 0" }}>
                      Add, edit, or delete customer reviews displayed in the homepage slider
                    </p>
                  </div>
                  <button type="button" onClick={openAddClientReview} className="btn-luxury-black" style={{ padding: "9px 16px", fontSize: "0.82rem" }}>
                    <Icon name="plus" style={{ width: "14px", height: "14px" }} />
                    <span>Add Review</span>
                  </button>
                </div>

                {clientFeedback && (
                  <div style={{ background: clientFeedback.type === "ok" ? "#ecfdf5" : "#fef2f2", border: `1px solid ${clientFeedback.type === "ok" ? "#a7f3d0" : "#fecaca"}`, color: clientFeedback.type === "ok" ? "#065f46" : "#b91c1c", padding: "10px 12px", borderRadius: "10px", fontSize: "0.82rem", fontWeight: 600, marginBottom: "14px" }}>
                    {clientFeedback.text}
                  </div>
                )}

                {clientLoading ? (
                  <div style={{ padding: "24px 0", textAlign: "center", color: "#5c5852" }}>Loading reviews...</div>
                ) : testimonials.length === 0 ? (
                  <div style={{ background: "#FFFFFF", borderRadius: "12px", padding: "24px", textAlign: "center", color: "#5c5852" }}>
                    No client testimonials added yet.
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    {testimonials.map((rev) => (
                      <div key={rev.id} className="admin-cat-row" style={{ alignItems: "flex-start" }}>
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", marginBottom: "4px" }}>
                            <strong style={{ fontSize: "0.96rem", color: "#111111" }}>{rev.name}</strong>
                            <span style={{ fontSize: "0.72rem", color: "#8a6d43", fontWeight: 700 }}>
                              {"★".repeat(rev.stars)} ({rev.stars}/5)
                            </span>
                            <span
                              style={{
                                fontSize: "0.68rem",
                                fontWeight: 700,
                                padding: "2px 8px",
                                borderRadius: "999px",
                                background: rev.is_active ? "#111111" : "rgba(17,17,17,0.08)",
                                color: rev.is_active ? "#E8C99F" : "#5c5852",
                              }}
                            >
                              {rev.is_active ? "Active" : "Hidden"}
                            </span>
                          </div>
                          <div style={{ fontSize: "0.76rem", color: "#5c5852", marginBottom: "4px" }}>
                            {rev.role}{rev.location ? ` · ${rev.location}` : ""} · Badge: <strong>{rev.badge}</strong> · Order #{rev.display_order}
                          </div>
                          <div style={{ fontSize: "0.82rem", color: "#111111", lineHeight: 1.45 }}>
                            &ldquo;{rev.quote}&rdquo;
                          </div>
                        </div>

                        <div className="admin-cat-actions">
                          <button type="button" onClick={() => startEditClientReview(rev)} className="admin-cat-btn-edit">Edit</button>
                          <button type="button" onClick={() => handleDeleteClientReview(rev)} className="admin-cat-btn-delete">Delete</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}
          </main>
        ) : section === "newsletter" ? (
          <main style={{ padding: "20px clamp(14px, 3vw, 32px) 48px", maxWidth: "960px" }}>
            <section style={{ background: "#F7F4EF", borderRadius: "18px", padding: "clamp(16px, 3vw, 24px)", border: "1px solid rgba(17,17,17,0.08)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", marginBottom: "14px", flexWrap: "wrap" }}>
                <div>
                  <h2 style={{ fontSize: "1.12rem", fontWeight: 800, margin: 0, color: "#111111" }}>
                    Newsletter Subscribers ({subscribers.length})
                  </h2>
                  <p style={{ fontSize: "0.78rem", color: "#5c5852", margin: "2px 0 0" }}>
                    Emails submitted from the Stay in Style newsletter section
                  </p>
                </div>
                <input
                  type="search"
                  value={subsSearch}
                  onChange={(e) => setSubsSearch(e.target.value)}
                  placeholder="Search email..."
                  style={{
                    flex: "1 1 200px",
                    maxWidth: "260px",
                    padding: "8px 12px",
                    borderRadius: "999px",
                    border: "1px solid rgba(17,17,17,0.16)",
                    background: "#FFFFFF",
                    fontSize: "0.82rem",
                  }}
                />
              </div>

              {subsFeedback && (
                <div style={{ background: subsFeedback.type === "ok" ? "#ecfdf5" : "#fef2f2", border: `1px solid ${subsFeedback.type === "ok" ? "#a7f3d0" : "#fecaca"}`, color: subsFeedback.type === "ok" ? "#065f46" : "#b91c1c", padding: "10px 12px", borderRadius: "10px", fontSize: "0.82rem", fontWeight: 600, marginBottom: "14px" }}>
                  {subsFeedback.text}
                </div>
              )}

              {subsLoading ? (
                <div style={{ padding: "24px 0", textAlign: "center", color: "#5c5852" }}>Loading subscribers...</div>
              ) : filteredSubscribers.length === 0 ? (
                <div style={{ background: "#FFFFFF", borderRadius: "12px", padding: "28px", textAlign: "center", color: "#5c5852" }}>
                  No newsletter subscribers yet.
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {filteredSubscribers.map((sub) => (
                    <div key={sub.id} className="admin-cat-row">
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                          <strong style={{ fontSize: "0.94rem", color: "#111111" }}>{sub.email}</strong>
                          <span style={{ fontSize: "0.68rem", fontWeight: 700, padding: "2px 8px", borderRadius: "999px", background: "#111111", color: "#E8C99F" }}>
                            {sub.status || "Subscribed"}
                          </span>
                        </div>
                        <div style={{ fontSize: "0.74rem", color: "#5c5852", marginTop: "3px" }}>
                          Subscribed on{" "}
                          {new Date(sub.created_at).toLocaleString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteSubscriber(sub)}
                        className="admin-cat-btn-delete"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </main>
        ) : section === "issues" ? (
          <main style={{ padding: "20px clamp(14px, 3vw, 32px) 48px", maxWidth: "1020px" }}>
            <section style={{ background: "#F7F4EF", borderRadius: "18px", padding: "clamp(16px, 3vw, 24px)", border: "1px solid rgba(17,17,17,0.08)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", marginBottom: "14px", flexWrap: "wrap" }}>
                <div>
                  <h2 style={{ fontSize: "1.12rem", fontWeight: 800, margin: 0, color: "#111111" }}>
                    Submitted Contact Issues ({issues.length})
                  </h2>
                  <p style={{ fontSize: "0.78rem", color: "#5c5852", margin: "2px 0 0" }}>
                    Customer issues &amp; inquiries submitted from the Contact Us page
                  </p>
                </div>
              </div>

              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
                <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                  {["All", ...ISSUE_STATUS_OPTIONS].map((st) => {
                    const active = issueStatusFilter === st;
                    const count =
                      st === "All"
                        ? issues.length
                        : issues.filter((i) => i.status.toLowerCase() === st.toLowerCase()).length;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setIssueStatusFilter(st)}
                        style={{
                          padding: "6px 12px",
                          borderRadius: "999px",
                          border: active ? "1px solid #111111" : "1px solid rgba(17,17,17,0.14)",
                          background: active ? "#111111" : "#FFFFFF",
                          color: active ? "#E8C99F" : "#111111",
                          fontSize: "0.76rem",
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        {st} ({count})
                      </button>
                    );
                  })}
                </div>

                <input
                  type="search"
                  value={issueSearch}
                  onChange={(e) => setIssueSearch(e.target.value)}
                  placeholder="Search ticket, user, subject..."
                  style={{
                    flex: "1 1 200px",
                    maxWidth: "260px",
                    padding: "8px 12px",
                    borderRadius: "999px",
                    border: "1px solid rgba(17,17,17,0.16)",
                    background: "#FFFFFF",
                    fontSize: "0.82rem",
                  }}
                />
              </div>

              {issueFeedback && (
                <div style={{ background: issueFeedback.type === "ok" ? "#ecfdf5" : "#fef2f2", border: `1px solid ${issueFeedback.type === "ok" ? "#a7f3d0" : "#fecaca"}`, color: issueFeedback.type === "ok" ? "#065f46" : "#b91c1c", padding: "10px 12px", borderRadius: "10px", fontSize: "0.82rem", fontWeight: 600, marginBottom: "14px" }}>
                  {issueFeedback.text}
                </div>
              )}

              {issuesLoading ? (
                <div style={{ padding: "24px 0", textAlign: "center", color: "#5c5852" }}>Loading contact issues...</div>
              ) : filteredIssues.length === 0 ? (
                <div style={{ background: "#FFFFFF", borderRadius: "12px", padding: "28px", textAlign: "center", color: "#5c5852" }}>
                  {issues.length === 0 ? "No customer issues submitted yet." : "No issues match the current filter."}
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  {filteredIssues.map((iss) => (
                    <div
                      key={iss.id}
                      style={{
                        background: "#FFFFFF",
                        borderRadius: "14px",
                        padding: "16px",
                        border: "1px solid rgba(17,17,17,0.08)",
                        display: "flex",
                        flexDirection: "column",
                        gap: "10px",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                          <strong style={{ fontSize: "0.96rem", color: "#111111" }}>#{iss.ticket_number}</strong>
                          <span
                            style={{
                              fontSize: "0.68rem",
                              fontWeight: 800,
                              padding: "2px 9px",
                              borderRadius: "999px",
                              background:
                                iss.status === "Resolved"
                                  ? "#ecfdf5"
                                  : iss.status === "In Progress"
                                    ? "#E8C99F"
                                    : "#fef3c7",
                              color:
                                iss.status === "Resolved"
                                  ? "#065f46"
                                  : iss.status === "In Progress"
                                    ? "#111111"
                                    : "#92400e",
                            }}
                          >
                            {iss.status}
                          </span>
                          <span style={{ fontSize: "0.72rem", fontWeight: 700, padding: "2px 8px", borderRadius: "999px", background: "#F7F4EF", color: "#5c5852" }}>
                            {iss.category}
                          </span>
                          {iss.order_number && (
                            <span style={{ fontSize: "0.72rem", fontWeight: 700, color: "#111111" }}>
                              Order #{iss.order_number}
                            </span>
                          )}
                        </div>
                        <span style={{ fontSize: "0.74rem", color: "#5c5852" }}>
                          {new Date(iss.created_at).toLocaleString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>

                      <div style={{ fontSize: "0.92rem", fontWeight: 800, color: "#111111" }}>
                        {iss.subject}
                      </div>
                      <div style={{ fontSize: "0.84rem", color: "#3f3b36", lineHeight: 1.5, background: "#F7F4EF", padding: "10px 12px", borderRadius: "10px" }}>
                        {iss.message}
                      </div>
                      <div style={{ fontSize: "0.78rem", color: "#5c5852" }}>
                        From: <strong style={{ color: "#111111" }}>{iss.name}</strong> ({iss.email}
                        {iss.phone ? ` · ${iss.phone}` : ""})
                      </div>

                      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center", paddingTop: "8px", borderTop: "1px solid rgba(17,17,17,0.06)" }}>
                        <select
                          aria-label={`Status for ${iss.ticket_number}`}
                          value={iss.status}
                          disabled={issueUpdatingId === iss.id}
                          onChange={(e) => handleUpdateIssue(iss, e.target.value)}
                          style={{
                            padding: "7px 10px",
                            borderRadius: "9px",
                            border: "1px solid rgba(17,17,17,0.18)",
                            background: "#FFFFFF",
                            color: "#111111",
                            fontSize: "0.78rem",
                            fontWeight: 700,
                          }}
                        >
                          {ISSUE_STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>

                        <input
                          type="text"
                          value={issueNotesDraft[iss.id] ?? ""}
                          onChange={(e) =>
                            setIssueNotesDraft((prev) => ({
                              ...prev,
                              [iss.id]: e.target.value,
                            }))
                          }
                          placeholder="Resolution note..."
                          style={{
                            flex: "1 1 200px",
                            padding: "7px 10px",
                            borderRadius: "9px",
                            border: "1px solid rgba(17,17,17,0.16)",
                            background: "#FFFFFF",
                            fontSize: "0.8rem",
                          }}
                        />

                        <button
                          type="button"
                          onClick={() => handleUpdateIssue(iss)}
                          disabled={issueUpdatingId === iss.id}
                          className="admin-cat-btn-edit"
                        >
                          Save Note
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteIssue(iss)}
                          disabled={issueUpdatingId === iss.id}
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
          </main>
        ) : null}
      </div>
    </div>
  );
}
