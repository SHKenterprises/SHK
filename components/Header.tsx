"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { getUserDisplayFromEmail } from "@/lib/userDisplay";
import { Icon } from "./SvgSprite";

interface HeaderProps {
  onOpenQuote?: (productName?: string) => void;
  onSearch?: (query: string) => void;
}

export function Header({ onSearch }: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const isHome = pathname === "/";

  const { itemCount, wishlist } = useCart();
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [openDropdown, setOpenDropdown] = useState<"shop" | "collections" | null>(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const userDisplay = user ? getUserDisplayFromEmail(user.email) : null;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const closeAll = () => {
    setMenuOpen(false);
    setOpenDropdown(null);
    setUserMenuOpen(false);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    if (isHome && onSearch) {
      onSearch(searchTerm.trim());
    }
    router.push(`/products?search=${encodeURIComponent(searchTerm.trim())}`);
    setSearchOpen(false);
  };

  return (
    <header className={`header fashion-header ${isHome ? "home-overlay" : ""} ${isScrolled ? "scrolled" : ""}`}>
      <div className="container">
        <Link href="/" className="logo fashion-logo" aria-label="SHK ENTERPRISES Homepage" onClick={closeAll}>
          <div className="fashion-logo-stack">
            <span className="fashion-logo-main">SHK</span>
            <span className="fashion-logo-sub">ENTERPRISES</span>
          </div>
        </Link>

        <nav ref={navRef}>
          {menuOpen && (
            <div className="mobile-nav-backdrop" onClick={closeAll} />
          )}

          <ul className={`nav-links ${menuOpen ? "active" : ""}`} id="navLinks">
            <li className="mobile-drawer-header">
              <div className="fashion-logo-stack">
                <span className="fashion-logo-main" style={{ fontSize: "1.35rem" }}>SHK</span>
                <span className="fashion-logo-sub">ENTERPRISES</span>
              </div>
              <button
                type="button"
                onClick={closeAll}
                className="mobile-drawer-close"
                aria-label="Close navigation menu"
              >
                <Icon name="x" style={{ width: "20px", height: "20px" }} />
              </button>
            </li>

            <li>
              <Link
                href="/"
                className={isHome ? "active" : ""}
                onClick={closeAll}
              >
                Home
              </Link>
            </li>

            {/* Shop Dropdown */}
            <li className="fashion-nav-dropdown-wrap">
              <button
                type="button"
                className={`fashion-nav-trigger ${pathname.startsWith("/products") || openDropdown === "shop" ? "active" : ""}`}
                onClick={() => setOpenDropdown((prev) => (prev === "shop" ? null : "shop"))}
                aria-expanded={openDropdown === "shop"}
              >
                <span>Shop</span>
                <Icon
                  name="chevron-down"
                  style={{
                    width: "13px",
                    height: "13px",
                    transform: openDropdown === "shop" ? "rotate(180deg)" : "rotate(0deg)",
                    transition: "transform 0.2s ease",
                  }}
                />
              </button>

              {openDropdown === "shop" && (
                <div className="fashion-nav-dropdown">
                  <Link href="/products" onClick={closeAll}>
                    <span>All Clothing</span>
                    <Icon name="arrow-right" style={{ width: "13px", height: "13px" }} />
                  </Link>
                  <Link href="/products?filter=new" onClick={closeAll}>
                    <span>New Arrivals</span>
                    <span className="fashion-nav-dropdown-badge">NEW</span>
                  </Link>
                  <Link href="/products?filter=bestsellers" onClick={closeAll}>
                    <span>Bestsellers</span>
                  </Link>
                  <Link href="/products?filter=sale" onClick={closeAll}>
                    <span>Up to 50% Off Sale</span>
                    <span className="fashion-nav-dropdown-badge">SALE</span>
                  </Link>
                  <div className="fashion-nav-dropdown-divider" />
                  <Link href="/products?category=oxford" onClick={closeAll}>
                    <span>Oxford Shirts</span>
                  </Link>
                  <Link href="/products?category=linen" onClick={closeAll}>
                    <span>Linen Shirts</span>
                  </Link>
                  <Link href="/products?category=corduroy" onClick={closeAll}>
                    <span>Corduroy Shirts</span>
                  </Link>
                </div>
              )}
            </li>

            {/* Collections Dropdown */}
            <li className="fashion-nav-dropdown-wrap">
              <button
                type="button"
                className={`fashion-nav-trigger ${pathname.startsWith("/collections") || openDropdown === "collections" ? "active" : ""}`}
                onClick={() => setOpenDropdown((prev) => (prev === "collections" ? null : "collections"))}
                aria-expanded={openDropdown === "collections"}
              >
                <span>Collections</span>
                <Icon
                  name="chevron-down"
                  style={{
                    width: "13px",
                    height: "13px",
                    transform: openDropdown === "collections" ? "rotate(180deg)" : "rotate(0deg)",
                    transition: "transform 0.2s ease",
                  }}
                />
              </button>

              {openDropdown === "collections" && (
                <div className="fashion-nav-dropdown">
                  <Link href="/collections" onClick={closeAll}>
                    <span>All Collections</span>
                    <Icon name="arrow-right" style={{ width: "13px", height: "13px" }} />
                  </Link>
                  <div className="fashion-nav-dropdown-divider" />
                  <Link href="/collections?category=mens" onClick={closeAll}>
                    <span>Men&apos;s Wear</span>
                  </Link>
                  <Link href="/collections?category=oxford" onClick={closeAll}>
                    <span>Oxford Shirts</span>
                  </Link>
                  <Link href="/collections?category=linen" onClick={closeAll}>
                    <span>Linen Shirts</span>
                  </Link>
                  <Link href="/collections?category=corduroy" onClick={closeAll}>
                    <span>Corduroy Shirts</span>
                  </Link>
                  <Link href="/collections?category=slimfit" onClick={closeAll}>
                    <span>Slim Fit</span>
                  </Link>
                  <Link href="/collections?category=packs" onClick={closeAll}>
                    <span>Signature Edit</span>
                  </Link>
                </div>
              )}
            </li>

            <li>
              <Link
                href="/about"
                className={pathname === "/about" ? "active" : ""}
                onClick={closeAll}
              >
                About Us
              </Link>
            </li>
            <li>
              <Link
                href="/contact"
                className={pathname === "/contact" ? "active" : ""}
                onClick={closeAll}
              >
                Contact Us
              </Link>
            </li>

            <li className="mobile-drawer-auth">
              {user && userDisplay ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "10px", width: "100%" }}>
                  <Link
                    href="/profile"
                    onClick={closeAll}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "8px",
                      background: "#E8C99F",
                      color: "#111111",
                      padding: "11px",
                      borderRadius: "10px",
                      fontWeight: 700,
                    }}
                  >
                    <span
                      style={{
                        width: "22px",
                        height: "22px",
                        borderRadius: "50%",
                        background: "#111111",
                        color: "#E8C99F",
                        display: "inline-grid",
                        placeItems: "center",
                        fontSize: "0.75rem",
                        fontWeight: 800,
                      }}
                    >
                      {userDisplay.initial}
                    </span>
                    <span>Profile ({userDisplay.firstName})</span>
                  </Link>
                  <Link
                    href="/profile?tab=orders"
                    onClick={closeAll}
                    style={{
                      textAlign: "center",
                      background: "rgba(255,255,255,0.08)",
                      border: "1px solid rgba(255,255,255,0.16)",
                      color: "#FFFFFF",
                      padding: "10px",
                      borderRadius: "10px",
                      fontWeight: 700,
                    }}
                  >
                    Orders
                  </Link>
                  <button
                    type="button"
                    onClick={async () => {
                      await logout();
                      closeAll();
                      router.push("/login");
                    }}
                    style={{
                      width: "100%",
                      padding: "10px",
                      background: "rgba(255,255,255,0.08)",
                      border: "1px solid rgba(255,255,255,0.16)",
                      color: "#FFFFFF",
                      borderRadius: "10px",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "10px", width: "100%" }}>
                  <Link
                    href="/login"
                    onClick={closeAll}
                    style={{
                      textAlign: "center",
                      background: "rgba(255,255,255,0.08)",
                      border: "1px solid rgba(255,255,255,0.16)",
                      color: "#FFFFFF",
                      padding: "11px",
                      borderRadius: "10px",
                      fontWeight: 700,
                    }}
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    onClick={closeAll}
                    style={{
                      textAlign: "center",
                      background: "#E8C99F",
                      color: "#111111",
                      padding: "11px",
                      borderRadius: "10px",
                      fontWeight: 800,
                    }}
                  >
                    Create Account
                  </Link>
                </div>
              )}
            </li>
          </ul>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            className="header-icon-minimal"
            aria-label="Search clothing catalog"
            title="Search"
          >
            <Icon name="search" style={{ width: "19px", height: "19px", color: "#FFFFFF" }} />
          </button>

          <Link
            href="/wishlist"
            className="header-icon-minimal"
            aria-label="View saved items"
            title="Wishlist"
          >
            <Icon
              name="heart"
              style={{
                width: "19px",
                height: "19px",
                color: wishlist.length > 0 ? "#E8C99F" : "#FFFFFF",
                fill: wishlist.length > 0 ? "#E8C99F" : "none",
              }}
            />
            {wishlist.length > 0 && (
              <span className="fashion-icon-badge">{wishlist.length}</span>
            )}
          </Link>

          {user && userDisplay ? (
            <div ref={userMenuRef} style={{ position: "relative", display: "inline-flex", alignItems: "center" }}>
              <button
                type="button"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                className="header-user-letter-btn"
                aria-expanded={userMenuOpen}
                aria-label={`Account menu for ${userDisplay.firstName}`}
                title={`${userDisplay.firstName} (${user.email})`}
              >
                {userDisplay.initial}
              </button>

              {userMenuOpen && (
                <div className="header-user-dropdown">
                  <div
                    style={{
                      padding: "8px 10px 10px",
                      marginBottom: "6px",
                      borderBottom: "1px solid rgba(255,255,255,0.1)",
                    }}
                  >
                    <div style={{ fontSize: "0.86rem", fontWeight: 700, color: "#FFFFFF" }}>
                      {userDisplay.firstName}
                    </div>
                    <div
                      style={{
                        fontSize: "0.73rem",
                        color: "rgba(255,255,255,0.62)",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {user.email}
                    </div>
                  </div>

                  <Link href="/profile" onClick={closeAll} className="header-user-dropdown-link">
                    <Icon name="user" style={{ width: "15px", height: "15px" }} />
                    <span>Profile</span>
                  </Link>

                  <Link href="/profile?tab=orders" onClick={closeAll} className="header-user-dropdown-link">
                    <Icon name="package" style={{ width: "15px", height: "15px" }} />
                    <span>Orders</span>
                  </Link>

                  <div style={{ height: "1px", background: "rgba(255,255,255,0.1)", margin: "6px 0" }} />

                  <button
                    type="button"
                    onClick={async () => {
                      await logout();
                      closeAll();
                      router.push("/login");
                    }}
                    className="header-user-signout-btn"
                  >
                    <Icon name="logout" style={{ width: "15px", height: "15px" }} />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="header-icon-minimal"
              aria-label="Sign In or Register"
              title="Sign In / Register"
            >
              <Icon
                name="user"
                style={{
                  width: "19px",
                  height: "19px",
                  color: "#FFFFFF",
                }}
              />
            </Link>
          )}

          <Link
            href="/cart"
            className="header-icon-minimal"
            aria-label="View shopping bag"
            title="Shopping Bag"
          >
            <Icon name="cart" style={{ width: "19px", height: "19px", color: "#FFFFFF" }} />
            <span className="fashion-icon-badge">{itemCount}</span>
          </Link>

          <button
            className="mobile-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle Navigation"
          >
            <Icon name={menuOpen ? "x" : "menu"} id="menuIcon" />
          </button>
        </div>
      </div>

      {searchOpen && (
        <div
          style={{
            background: "rgba(17, 17, 17, 0.96)",
            borderTop: "1px solid rgba(255,255,255,0.08)",
            padding: "12px 0",
          }}
        >
          <div className="container">
            <form
              onSubmit={handleSearchSubmit}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                maxWidth: "640px",
                margin: "0 auto",
              }}
            >
              <input
                type="text"
                autoFocus
                placeholder="Search Oxford, Linen, Corduroy, Tees..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  flex: 1,
                  padding: "10px 16px",
                  borderRadius: "999px",
                  border: "1px solid rgba(232,201,159,0.35)",
                  background: "#181818",
                  color: "#FFFFFF",
                  fontSize: "0.9rem",
                }}
              />
              <button
                type="submit"
                style={{
                  padding: "10px 20px",
                  borderRadius: "999px",
                  border: "none",
                  background: "#E8C99F",
                  color: "#111111",
                  fontWeight: 700,
                  fontSize: "0.85rem",
                  cursor: "pointer",
                }}
              >
                Search
              </button>
            </form>
          </div>
        </div>
      )}
    </header>
  );
}
