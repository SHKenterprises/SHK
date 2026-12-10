"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/SvgSprite";

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

const KPI_STATS = [
  {
    label: "Total Revenue",
    value: "₹2,84,500",
    change: "+14.2% vs last month",
  },
  {
    label: "Total Orders",
    value: "148",
    change: "+9.4% vs last month",
  },
  {
    label: "Customers",
    value: "92",
    change: "+18 new this week",
  },
  {
    label: "Avg. Order Value",
    value: "₹1,922",
    change: "+4.1% vs last month",
  },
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
  {
    name: "SHK Signature Oversized Black Tee",
    category: "Men's Wear",
    sold: 54,
    revenue: "₹48,546",
  },
  {
    name: "Champagne Classic Piqué Polo",
    category: "T-Shirts",
    sold: 41,
    revenue: "₹45,059",
  },
  {
    name: "Luxury Heavyweight Hoodie",
    category: "Hoodies",
    sold: 28,
    revenue: "₹55,972",
  },
  {
    name: "Classic Tailored Oxford Shirt",
    category: "Oxford Shirts",
    sold: 25,
    revenue: "₹37,475",
  },
];

const RECENT_ORDERS = [
  {
    id: "SHK-1048",
    customer: "Rohan Mehta",
    city: "Mumbai",
    item: "Signature Oversized Black Tee × 2",
    total: "₹1,798",
    payment: "UPI",
    status: "Delivered",
  },
  {
    id: "SHK-1047",
    customer: "Ananya Kapoor",
    city: "Delhi",
    item: "Champagne Classic Piqué Polo",
    total: "₹1,099",
    payment: "UPI",
    status: "Dispatched",
  },
  {
    id: "SHK-1046",
    customer: "Vikram Rathore",
    city: "Jaipur",
    item: "Luxury Heavyweight Hoodie",
    total: "₹1,999",
    payment: "COD",
    status: "Processing",
  },
  {
    id: "SHK-1045",
    customer: "Sneha Patil",
    city: "Pune",
    item: "Classic Tailored Oxford Shirt × 2",
    total: "₹2,998",
    payment: "UPI",
    status: "Delivered",
  },
  {
    id: "SHK-1044",
    customer: "Aman Sharma",
    city: "Bengaluru",
    item: "Linen Relaxed Resort Shirt",
    total: "₹1,599",
    payment: "UPI",
    status: "Dispatched",
  },
];

function getStatusBadgeStyle(status: string): React.CSSProperties {
  if (status === "Delivered") {
    return {
      background: "#ecfdf5",
      color: "#065f46",
      border: "1px solid #a7f3d0",
    };
  }
  if (status === "Dispatched") {
    return {
      background: "#111111",
      color: "#E8C99F",
      border: "1px solid #111111",
    };
  }
  return {
    background: "#E8C99F",
    color: "#111111",
    border: "1px solid rgba(17,17,17,0.16)",
  };
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
      })
      .catch(() => {
        if (active) router.replace("/admin/login");
      });
    return () => {
      active = false;
    };
  }, [router]);

  const handleSignOut = async () => {
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
    } catch { }
    router.replace("/admin/login");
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
      {/* Mobile Sidebar Backdrop */}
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
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                padding: "11px 14px",
                borderRadius: "10px",
                background: "#E8C99F",
                color: "#111111",
                fontWeight: 800,
                fontSize: "0.9rem",
              }}
            >
              <Icon name="gear" style={{ width: "16px", height: "16px" }} />
              <span>Dashboard</span>
            </div>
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

      {/* Main White + Warm Cream Dashboard Area */}
      <div style={{ flex: 1, minWidth: 0, background: "#FFFFFF" }}>
        {/* Top Bar */}
        <header
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "18px clamp(16px, 3vw, 32px)",
            borderBottom: "1px solid rgba(17,17,17,0.08)",
            background: "#FFFFFF",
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
                Store Dashboard
              </h1>
              <p style={{ fontSize: "0.8rem", color: "#5c5852", margin: "2px 0 0" }}>
                SHK ENTERPRISES performance overview
              </p>
            </div>
          </div>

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
        </header>

        {/* Dashboard Content */}
        <main style={{ padding: "24px clamp(16px, 3vw, 32px) 48px", display: "grid", gap: "24px" }}>
          {/* 4 KPI Cards */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(min(200px, 100%), 1fr))",
              gap: "16px",
            }}
          >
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

          {/* Weekly Revenue Chart + Top Clothing Products */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(min(300px, 100%), 1fr))",
              gap: "20px",
            }}
          >
            {/* 7-Day Revenue Overview */}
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

            {/* Top Selling Styles */}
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
                      <div
                        style={{
                          fontSize: "0.86rem",
                          fontWeight: 700,
                          color: "#111111",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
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

          {/* Recent Orders Table */}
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
                      <td style={{ padding: "12px 14px", fontWeight: 700, color: "#111111", whiteSpace: "nowrap" }}>
                        #{ord.id}
                      </td>
                      <td style={{ padding: "12px 14px" }}>
                        <div style={{ fontWeight: 600, color: "#111111" }}>{ord.customer}</div>
                        <div style={{ fontSize: "0.74rem", color: "#5c5852" }}>{ord.city}</div>
                      </td>
                      <td style={{ padding: "12px 14px", color: "#5c5852" }}>{ord.item}</td>
                      <td style={{ padding: "12px 14px", fontWeight: 600, color: "#111111" }}>{ord.payment}</td>
                      <td style={{ padding: "12px 14px", fontWeight: 700, color: "#111111", whiteSpace: "nowrap" }}>
                        {ord.total}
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
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
