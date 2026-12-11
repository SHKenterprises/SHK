import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SvgSprite } from "@/components/SvgSprite";
import { CartProvider } from "@/context/CartContext";
import { WishlistDrawer } from "@/components/WishlistDrawer";
import { AuthProvider } from "@/context/AuthContext";
import { VisitTracker } from "@/components/VisitTracker";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://shkenterprises.in"),
  title: "SHK ENTERPRISES | Wear Your Attitude — Luxury Fashion & Streetwear",
  description:
    "Discover premium streetwear, oversized tees, heavyweight hoodies, denim jackets, and tailored trousers from SHK ENTERPRISES. Fashion Today. Confidence Forever.",
  icons: {
    icon: "/favicon.svg",
  },
  other: {
    google: "notranslate",
  },
};

export const viewport: Viewport = {
  themeColor: "#111111",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className="notranslate" translate="no">
      <head>
        <meta name="google" content="notranslate" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,600;0,700;1,600;1,700&family=Dancing+Script:wght@500;600;700&family=Inter:wght@300;400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="notranslate" translate="no">
        <AuthProvider>
          <CartProvider>
            <SvgSprite />
            <VisitTracker />
            <WishlistDrawer />
            {children}
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
