"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/SvgSprite";
import { useAuth } from "@/context/AuthContext";

export default function RegisterPage() {
  const router = useRouter();
  const { user, loading, register } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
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

    if (name.trim().length < 2) {
      setError("Please enter your full name (at least 2 characters).");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    const res = await register({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      password,
    });

    if (!res.success) {
      setError(res.error || "Could not create account.");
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
      <div style={{ width: "100%", maxWidth: "460px", margin: "0 auto" }}>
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
              Create Account
            </h1>
            <p style={{ fontSize: "0.86rem", color: "#5c5852", margin: 0 }}>
              Register for faster checkout and saved profile details.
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

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "13px" }}>
            <div>
              <label
                htmlFor="reg-name"
                style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, color: "#111111", marginBottom: "5px" }}
              >
                Full Name *
              </label>
              <input
                id="reg-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Rohan Mehta"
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

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "12px" }}>
              <div>
                <label
                  htmlFor="reg-email"
                  style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, color: "#111111", marginBottom: "5px" }}
                >
                  Email Address *
                </label>
                <input
                  id="reg-email"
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
                  htmlFor="reg-phone"
                  style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, color: "#111111", marginBottom: "5px" }}
                >
                  Phone Number
                </label>
                <input
                  id="reg-phone"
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
                    color: "#111111",
                    fontSize: "0.9rem",
                    boxSizing: "border-box",
                  }}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-password"
                style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, color: "#111111", marginBottom: "5px" }}
              >
                Password (min 8 characters) *
              </label>
              <div style={{ position: "relative" }}>
                <input
                  id="reg-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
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

            <div>
              <label
                htmlFor="reg-confirm"
                style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, color: "#111111", marginBottom: "5px" }}
              >
                Confirm Password *
              </label>
              <input
                id="reg-confirm"
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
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

            <button
              type="submit"
              disabled={submitting}
              className="btn-champagne"
              style={{ width: "100%", padding: "11px 18px", marginTop: "4px", fontSize: "0.9rem" }}
            >
              <span>{submitting ? "Creating Account..." : "Create Account"}</span>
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
            Already have an account?{" "}
            <Link href="/login" style={{ color: "#111111", fontWeight: 700, textDecoration: "underline" }}>
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
