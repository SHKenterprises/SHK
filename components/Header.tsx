"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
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
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [openDropdown, setOpenDropdown] = useState<"shop" | "collections" | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const navRef = useRef<HTMLElement>(null);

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
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const closeAll = () => {
    setMenuOpen(false);
    setOpenDropdown(null);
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
