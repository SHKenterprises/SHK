"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/SvgSprite";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const router = useRouter();
  const { user, loading, login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && user) {
      router.replace("/profile");
    }
  }, [loading, user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const res = await login(email.trim(), password);
    if (!res.success) {
      setError(res.error || "Invalid email or password.");
      setSubmitting(false);
      return;
    }

    router.push("/profile");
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
              ENTERPRISES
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
            <h1 style={{ fontSize: "1.55rem", fontWeight: 800, color: "#111111", margin: "0 0 6px" }}>
              Sign In
            </h1>
            <p style={{ fontSize: "0.86rem", color: "#5c5852", margin: 0 }}>
              Access your SHK ENTERPRISES account and orders.
            </p>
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
                htmlFor="login-email"
                style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, color: "#111111", marginBottom: "5px" }}
              >
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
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
                htmlFor="login-password"
                style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, color: "#111111", marginBottom: "5px" }}
              >
                Password
              </label>
              <div style={{ position: "relative" }}>
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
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
              <span>{submitting ? "Signing In..." : "Sign In"}</span>
              <Icon name="arrow-right" style={{ width: "15px", height: "15px" }} />
            </button>
          </form>

          <div
            style={{
              marginTop: "20px",
              paddingTop: "16px",
              borderTop: "1px solid rgba(17,17,17,0.1)",
              textAlign: "center",
              fontSize: "0.84rem",
              color: "#5c5852",
            }}
          >
            Don&apos;t have an account?{" "}
            <Link href="/register" style={{ color: "#111111", fontWeight: 700, textDecoration: "underline" }}>
              Create Account
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
