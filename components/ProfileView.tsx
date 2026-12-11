"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { TopBar } from "@/components/TopBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Icon } from "@/components/SvgSprite";
import { useAuth } from "@/context/AuthContext";
import { getUserDisplayFromEmail } from "@/lib/userDisplay";

interface UserOrder {
  id?: string;
  order_number?: string;
  customer_name?: string;
  customer_email?: string;
  customer_phone?: string;
  total?: number;
  subtotal?: number;
  discount?: number;
  shipping_fee?: number;
  status?: string;
  payment_method?: string;
  delivery_method?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  tracking_number?: string | null;
  items?: Array<{
    productId?: string;
    title?: string;
    name?: string;
    image?: string;
    quantity?: number;
    qty?: number;
    price?: number;
    size?: string;
    product?: { title?: string; price?: number; image?: string };
  }>;
  created_at?: string;
  updated_at?: string;
}

const ORDER_STEPS = ["Pending", "Processing", "Dispatched", "Delivered"] as const;

function getUserOrderBadgeStyle(status?: string): React.CSSProperties {
  const s = (status || "Pending").toLowerCase();
  if (s === "delivered") {
    return { background: "#ecfdf5", color: "#065f46", border: "1px solid #a7f3d0" };
  }
  if (s === "dispatched") {
    return { background: "#111111", color: "#E8C99F", border: "1px solid #111111" };
  }
  if (s === "processing") {
    return { background: "#E8C99F", color: "#111111", border: "1px solid rgba(17,17,17,0.16)" };
  }
  if (s === "cancelled") {
    return { background: "#fef2f2", color: "#b91c1c", border: "1px solid #fecaca" };
  }
  return { background: "#fef3c7", color: "#92400e", border: "1px solid #fde68a" };
}

function getOrderStageIndex(status?: string): number {
  const s = (status || "Pending").toLowerCase();
  if (s === "delivered") return 3;
  if (s === "dispatched") return 2;
  if (s === "processing") return 1;
  return 0;
}

function ProfileContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading, updateProfile, logout } = useAuth();

  const initialTab = searchParams.get("tab") === "orders" ? "orders" : "profile";
  const [activeTab, setActiveTab] = useState<"profile" | "orders">(initialTab);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [pincode, setPincode] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [orders, setOrders] = useState<UserOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  useEffect(() => {
    setActiveTab(searchParams.get("tab") === "orders" ? "orders" : "profile");
  }, [searchParams]);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    } else if (user) {
      setName(user.name || "");
      setPhone(user.phone || "");
      setAddress(user.address || "");
      setCity(user.city || "");
      setStateName(user.state || "");
      setPincode(user.pincode || "");
    }
  }, [loading, user, router]);

  const fetchUserOrders = React.useCallback(async () => {
    if (!user) return;
    setOrdersLoading(true);
    try {
      const res = await fetch("/api/auth/orders", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setOrders(Array.isArray(data?.orders) ? data.orders : []);
      }
    } catch {} finally {
      setOrdersLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    fetchUserOrders();

    const onFocus = () => {
      if (activeTab === "orders") {
        fetchUserOrders();
      }
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [user, activeTab, fetchUserOrders]);

  const handleTabSwitch = (tab: "profile" | "orders") => {
    setActiveTab(tab);
    router.replace(tab === "orders" ? "/profile?tab=orders" : "/profile");
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError(null);
    setSaveMessage(null);
    setSaving(true);

    const res = await updateProfile({
      name,
      phone,
      address,
      city,
      state: stateName,
      pincode,
    });

    setSaving(false);
    if (!res.success) {
      setSaveError(res.error || "Could not save profile changes.");
      return;
    }
    setSaveMessage("Profile saved successfully.");
  };

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  if (loading || !user) {
    return (
      <main
        style={{
          background: "#FFFFFF",
          minHeight: "70vh",
          display: "grid",
          placeItems: "center",
          color: "#111111",
        }}
      >
        Loading...
      </main>
    );
  }

  const { initial, firstName } = getUserDisplayFromEmail(user.email);

  return (
    <main style={{ backgroundColor: "#FFFFFF", minHeight: "82vh", padding: "32px 0 80px" }}>
      <div className="container" style={{ maxWidth: "1060px" }}>
        <div className="fashion-breadcrumb" style={{ marginBottom: "22px" }}>
          <Link href="/">Home</Link>
          <span>/</span>
          <span className="current">{activeTab === "orders" ? "Orders" : "Profile"}</span>
        </div>

        <div className="profile-layout-grid" style={{ alignItems: "start" }}>
          {/* Small Sidebar: Profile, Orders, Sign Out */}
          <aside
            style={{
              background: "#F7F4EF",
              borderRadius: "16px",
              padding: "18px",
              border: "1px solid rgba(17,17,17,0.08)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                paddingBottom: "14px",
                marginBottom: "14px",
                borderBottom: "1px solid rgba(17,17,17,0.08)",
              }}
            >
              <div
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "50%",
                  background: "#111111",
                  color: "#E8C99F",
                  display: "grid",
                  placeItems: "center",
                  fontWeight: 800,
                  fontSize: "1rem",
                  flexShrink: 0,
                }}
              >
                {initial}
              </div>
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontSize: "0.94rem",
                    fontWeight: 700,
                    color: "#111111",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {firstName}
                </div>
                <div
                  style={{
                    fontSize: "0.75rem",
                    color: "#5c5852",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {user.email}
                </div>
              </div>
            </div>

            <nav className="profile-sidebar-tabs" aria-label="Account navigation">
              <button
                type="button"
                onClick={() => handleTabSwitch("profile")}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "10px 12px",
                  borderRadius: "10px",
                  border: "none",
                  background: activeTab === "profile" ? "#111111" : "transparent",
                  color: activeTab === "profile" ? "#E8C99F" : "#111111",
                  fontWeight: activeTab === "profile" ? 700 : 600,
                  fontSize: "0.88rem",
                  cursor: "pointer",
                  textAlign: "left",
                }}
              >
                <Icon name="user" style={{ width: "16px", height: "16px" }} />
                <span>Profile</span>
              </button>

              <button
                type="button"
                onClick={() => handleTabSwitch("orders")}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "10px",
                  padding: "10px 12px",
                  borderRadius: "10px",
                  border: "none",
                  background: activeTab === "orders" ? "#111111" : "transparent",
                  color: activeTab === "orders" ? "#E8C99F" : "#111111",
                  fontWeight: activeTab === "orders" ? 700 : 600,
                  fontSize: "0.88rem",
                  cursor: "pointer",
                  textAlign: "left",
                }}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}>
                  <Icon name="package" style={{ width: "16px", height: "16px" }} />
                  <span>Orders</span>
                </span>
                {orders.length > 0 && (
                  <span
                    style={{
                      fontSize: "0.7rem",
                      fontWeight: 800,
                      padding: "2px 7px",
                      borderRadius: "999px",
                      background: activeTab === "orders" ? "#E8C99F" : "#111111",
                      color: activeTab === "orders" ? "#111111" : "#E8C99F",
                    }}
                  >
                    {orders.length}
                  </span>
                )}
              </button>
            </nav>

            <div
              style={{
                marginTop: "14px",
                paddingTop: "14px",
                borderTop: "1px solid rgba(17,17,17,0.08)",
              }}
            >
              <button
                type="button"
                onClick={handleLogout}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                  padding: "10px 12px",
                  borderRadius: "10px",
                  background: "#FFFFFF",
                  border: "1px solid rgba(17,17,17,0.14)",
                  color: "#111111",
                  fontWeight: 700,
                  fontSize: "0.86rem",
                  cursor: "pointer",
                }}
              >
                <Icon name="logout" style={{ width: "15px", height: "15px" }} />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>

          {/* Right Panel: Profile or Orders */}
          {activeTab === "profile" ? (
            <section
              style={{
                background: "#F7F4EF",
                borderRadius: "16px",
                padding: "clamp(20px, 3vw, 28px)",
                border: "1px solid rgba(17,17,17,0.08)",
              }}
            >
              <h1 style={{ fontSize: "1.4rem", fontWeight: 800, color: "#111111", margin: "0 0 4px" }}>
                My Profile
              </h1>
              <p style={{ fontSize: "0.86rem", color: "#5c5852", margin: "0 0 20px" }}>
                Your personal and delivery information stored in your account.
              </p>

              {saveError && (
                <div
                  style={{
                    background: "#fef2f2",
                    border: "1px solid #fecaca",
                    color: "#b91c1c",
                    padding: "10px 14px",
                    borderRadius: "10px",
                    fontSize: "0.84rem",
                    fontWeight: 600,
                    marginBottom: "16px",
                  }}
                >
                  {saveError}
                </div>
              )}

              {saveMessage && (
                <div
                  style={{
                    background: "#ecfdf5",
                    border: "1px solid #a7f3d0",
                    color: "#065f46",
                    padding: "10px 14px",
                    borderRadius: "10px",
                    fontSize: "0.84rem",
                    fontWeight: 600,
                    marginBottom: "16px",
                  }}
                >
                  {saveMessage}
                </div>
              )}

              <form onSubmit={handleSaveProfile} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(220px, 100%), 1fr))", gap: "14px" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, marginBottom: "5px" }}>
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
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
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={user.email}
                      disabled
                      style={{
                        width: "100%",
                        padding: "10px 12px",
                        borderRadius: "10px",
                        border: "1px solid rgba(17,17,17,0.1)",
                        background: "rgba(17,17,17,0.04)",
                        color: "#5c5852",
                        boxSizing: "border-box",
                      }}
                    />
                  </div>
                </div>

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
                    Street Address
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House / Flat No., Building, Street"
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

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(150px, 100%), 1fr))", gap: "14px" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, marginBottom: "5px" }}>
                      City
                    </label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Mumbai"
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
                      State
                    </label>
                    <input
                      type="text"
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      placeholder="Maharashtra"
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
                      PIN Code
                    </label>
                    <input
                      type="text"
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      placeholder="400050"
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

                <div style={{ marginTop: "6px" }}>
                  <button type="submit" disabled={saving} className="btn-champagne">
                    <span>{saving ? "Saving..." : "Save Profile"}</span>
                  </button>
                </div>
              </form>
            </section>
          ) : (
            <section
              style={{
                background: "#F7F4EF",
                borderRadius: "16px",
                padding: "clamp(20px, 3vw, 28px)",
                border: "1px solid rgba(17,17,17,0.08)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "18px" }}>
                <div>
                  <h1 style={{ fontSize: "1.4rem", fontWeight: 800, color: "#111111", margin: "0 0 4px" }}>
                    My Orders
                  </h1>
                  <p style={{ fontSize: "0.86rem", color: "#5c5852", margin: 0 }}>
                    Track your clothing orders and live fulfillment status.
                  </p>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    onClick={fetchUserOrders}
                    disabled={ordersLoading}
                    style={{
                      padding: "9px 14px",
                      borderRadius: "999px",
                      border: "1px solid rgba(17,17,17,0.16)",
                      background: "#FFFFFF",
                      color: "#111111",
                      fontSize: "0.8rem",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    {ordersLoading ? "Refreshing..." : "Refresh Status"}
                  </button>
                  <Link href="/products" className="btn-champagne" style={{ padding: "9px 18px", fontSize: "0.84rem" }}>
                    <span>Shop More</span>
                  </Link>
                </div>
              </div>

              {ordersLoading ? (
                <div style={{ padding: "32px 0", textAlign: "center", color: "#5c5852" }}>
                  Loading your orders...
                </div>
              ) : orders.length === 0 ? (
                <div
                  style={{
                    background: "#FFFFFF",
                    borderRadius: "14px",
                    padding: "36px 20px",
                    textAlign: "center",
                    border: "1px solid rgba(17,17,17,0.08)",
                  }}
                >
                  <p style={{ fontSize: "0.95rem", fontWeight: 600, color: "#111111", marginBottom: "12px" }}>
                    You have not placed any orders yet.
                  </p>
                  <Link href="/products" className="btn-luxury-black" style={{ padding: "10px 22px", fontSize: "0.86rem" }}>
                    <span>Explore Collection</span>
                    <Icon name="arrow-right" style={{ width: "14px", height: "14px" }} />
                  </Link>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                  {orders.map((ord) => {
                    const orderNum = ord.order_number || ord.id || "Order";
                    const createdLabel = ord.created_at
                      ? new Date(ord.created_at).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })
                      : "";
                    const itemsList = Array.isArray(ord.items) ? ord.items : [];
                    const currentStatus = ord.status || "Pending";
                    const isCancelled = currentStatus.toLowerCase() === "cancelled";
                    const stageIndex = getOrderStageIndex(currentStatus);

                    return (
                      <div
                        key={orderNum}
                        style={{
                          background: "#FFFFFF",
                          borderRadius: "14px",
                          padding: "18px",
                          border: "1px solid rgba(17,17,17,0.08)",
                          display: "flex",
                          flexDirection: "column",
                          gap: "14px",
                        }}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
                          <div>
                            <strong style={{ fontSize: "1rem", color: "#111111" }}>#{orderNum}</strong>
                            {createdLabel && (
                              <span style={{ fontSize: "0.78rem", color: "#5c5852", marginLeft: "10px" }}>
                                Placed on {createdLabel}
                              </span>
                            )}
                          </div>
                          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                            <span
                              style={{
                                ...getUserOrderBadgeStyle(currentStatus),
                                padding: "4px 12px",
                                borderRadius: "999px",
                                fontSize: "0.74rem",
                                fontWeight: 800,
                              }}
                            >
                              {currentStatus}
                            </span>
                            <strong style={{ fontSize: "1rem", color: "#111111" }}>
                              ₹{Number(ord.total || 0).toLocaleString("en-IN")}
                            </strong>
                          </div>
                        </div>

                        {/* Live Order Status Progress */}
                        {isCancelled ? (
                          <div
                            style={{
                              background: "#fef2f2",
                              border: "1px solid #fecaca",
                              color: "#b91c1c",
                              borderRadius: "10px",
                              padding: "8px 12px",
                              fontSize: "0.78rem",
                              fontWeight: 700,
                            }}
                          >
                            Order Cancelled
                          </div>
                        ) : (
                          <div
                            style={{
                              display: "grid",
                              gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
                              gap: "6px",
                              background: "#F7F4EF",
                              padding: "10px 12px",
                              borderRadius: "10px",
                            }}
                          >
                            {ORDER_STEPS.map((stepName, idx) => {
                              const done = idx <= stageIndex;
                              return (
                                <div key={stepName} style={{ textAlign: "center" }}>
                                  <div
                                    style={{
                                      height: "4px",
                                      borderRadius: "999px",
                                      background: done ? "#111111" : "rgba(17,17,17,0.14)",
                                      marginBottom: "6px",
                                    }}
                                  />
                                  <span
                                    style={{
                                      fontSize: "0.7rem",
                                      fontWeight: done ? 800 : 600,
                                      color: done ? "#111111" : "#8c857d",
                                    }}
                                  >
                                    {stepName}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {itemsList.length > 0 && (
                          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                            {itemsList.map((it, i) => {
                              const label = it.title || it.name || it.product?.title || "Item";
                              const qty = it.quantity || it.qty || 1;
                              const unitPrice = Number(it.price ?? it.product?.price ?? 0);
                              const thumb = it.image || it.product?.image || "/images/polo-street-editorial.jpeg";
                              return (
                                <div
                                  key={i}
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    gap: "10px",
                                    fontSize: "0.84rem",
                                    color: "#111111",
                                    background: "#F7F4EF",
                                    padding: "8px 10px",
                                    borderRadius: "10px",
                                  }}
                                >
                                  <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
                                    <img
                                      src={thumb}
                                      alt={label}
                                      style={{
                                        width: "38px",
                                        height: "38px",
                                        borderRadius: "7px",
                                        objectFit: "cover",
                                        objectPosition: "top center",
                                        flexShrink: 0,
                                      }}
                                    />
                                    <div style={{ minWidth: 0 }}>
                                      <div style={{ fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                        {label}
                                      </div>
                                      <div style={{ fontSize: "0.74rem", color: "#5c5852" }}>
                                        Qty: {qty}{it.size ? ` · ${it.size}` : ""}
                                      </div>
                                    </div>
                                  </div>
                                  {unitPrice > 0 && (
                                    <strong style={{ fontSize: "0.84rem", flexShrink: 0 }}>
                                      ₹{(unitPrice * qty).toLocaleString("en-IN")}
                                    </strong>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}

                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", paddingTop: "10px", borderTop: "1px solid rgba(17,17,17,0.06)", fontSize: "0.78rem", color: "#5c5852" }}>
                          <div>
                            <span>
                              {[ord.address, ord.city, ord.state, ord.pincode].filter(Boolean).join(", ") || "Order placed"}
                            </span>
                            <span style={{ marginLeft: "8px", fontWeight: 700, color: "#111111" }}>
                              · {(ord.payment_method || "upi").toUpperCase()} · {ord.delivery_method === "express" ? "Express" : "Standard"}
                            </span>
                            {ord.tracking_number && (
                              <span style={{ marginLeft: "8px", fontWeight: 700, color: "#111111" }}>
                                · Tracking: {ord.tracking_number}
                              </span>
                            )}
                          </div>
                          <Link
                            href={`/track-order?orderId=${encodeURIComponent(orderNum)}`}
                            style={{ color: "#111111", fontWeight: 700, textDecoration: "underline" }}
                          >
                            Track Timeline
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </div>
      </div>
    </main>
  );
}

export function ProfileView() {
  return (
    <>
      <TopBar />
      <Header />
      <Suspense
        fallback={
          <main
            style={{
              background: "#FFFFFF",
              minHeight: "70vh",
              display: "grid",
              placeItems: "center",
              color: "#111111",
            }}
          >
            Loading...
          </main>
        }
      >
        <ProfileContent />
      </Suspense>
      <Footer />
    </>
  );
}
