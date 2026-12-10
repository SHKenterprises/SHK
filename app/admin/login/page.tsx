"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/SvgSprite";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/auth/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (active && data?.authenticated) {
          router.replace("/admin");
        }
      })
      .catch(() => { });
    return () => {
      active = false;
    };
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Invalid administrator credentials.");
        setSubmitting(false);
        return;
      }
      router.push("/admin");
    } catch {
      setError("Network error while signing in.");
      setSubmitting(false);
    }
  };

  return (
    <main
      style={{
        backgroundColor: "#FFFFFF",
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "32px 16px",
      }}
    >
      <div style={{ width: "100%", maxWidth: "420px", margin: "0 auto" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "18px",
          }}
        >
          <Link
            href="/"
            style={{
              display: "inline-flex",
              flexDirection: "column",
              lineHeight: 1.05,
              textDecoration: "none",
            }}
          >
            <span style={{ fontSize: "1.35rem", fontWeight: 900, letterSpacing: "0.08em", color: "#111111" }}>
              SHK
            </span>
            <span style={{ fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.26em", color: "#8a6d43" }}>
              ENTERPRISES · ADMIN
            </span>
          </Link>

          <Link
            href="/"
            style={{
              fontSize: "0.82rem",
              fontWeight: 600,
              color: "#5c5852",
              textDecoration: "none",
            }}
          >
            ← Back to Store
          </Link>
        </div>

        <div
          style={{
            backgroundColor: "#F7F4EF",
            borderRadius: "18px",
            border: "1px solid rgba(17,17,17,0.08)",
            padding: "28px 26px",
            boxShadow: "0 14px 34px rgba(17,17,17,0.06)",
          }}
        >
          <div style={{ marginBottom: "20px" }}>
            <span
              style={{
                display: "inline-block",
                padding: "3px 10px",
                borderRadius: "999px",
                background: "#111111",
                color: "#E8C99F",
                fontSize: "0.68rem",
                fontWeight: 700,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                marginBottom: "10px",
              }}
            >
              Admin Portal
            </span>
            <h1 style={{ fontSize: "1.5rem", fontWeight: 800, color: "#111111", margin: "0 0 6px" }}>
              Admin Sign In
            </h1>
          </div>

          {error && (
            <div
              role="alert"
              style={{
                background: "#fef2f2",
                border: "1px solid #fecaca",
                color: "#b91c1c",
                padding: "10px 12px",
                borderRadius: "10px",
                fontSize: "0.82rem",
                fontWeight: 600,
                marginBottom: "16px",
              }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <div>
              <label
                htmlFor="admin-email"
                style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, color: "#111111", marginBottom: "5px" }}
              >
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  borderRadius: "10px",
                  border: "1px solid rgba(17,17,17,0.16)",
                  background: "#FFFFFF",
                  color: "#111111",
                  fontSize: "0.9rem",
                  boxSizing: "border-box",
                }}
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, color: "#111111", marginBottom: "5px" }}
              >
                Password
              </label>
              <div style={{ position: "relative" }}>
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  style={{
                    width: "100%",
                    padding: "10px 64px 10px 12px",
                    borderRadius: "10px",
                    border: "1px solid rgba(17,17,17,0.16)",
                    background: "#FFFFFF",
                    color: "#111111",
                    fontSize: "0.9rem",
                    boxSizing: "border-box",
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  style={{
                    position: "absolute",
                    right: "10px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    color: "#5c5852",
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-champagne"
              style={{ width: "100%", padding: "11px 18px", marginTop: "4px", fontSize: "0.9rem" }}
            >
              <span>{submitting ? "Verifying..." : "Sign In to Dashboard"}</span>
              <Icon name="arrow-right" style={{ width: "15px", height: "15px" }} />
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
