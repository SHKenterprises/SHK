export interface WholesaleTier {
  minQty: number;
  discountPercent: number;
  pricePerUnit: number;
}

export interface Product {
  id: string;
  slug: string;
  category: "mens" | "womens" | "tshirts" | "hoodies" | "jackets" | "trousers" | string;
  brand: "SHK Enterprises" | string;
  title: string;
  shortDesc: string;
  description: string;
  price: number;
  originalPrice: number;
  discount: number;
  image: string;
  gallery: string[];
  badge: string;
  meta: string;
  specs: string[];
  specDetails: Record<string, string>;
  oemTag: string;
  stock: number;
  inStock: boolean;
  rating: number;
  reviewsCount: number;
  compatibleBikes: string[];
  warranty: string;
  wholesaleTiers: WholesaleTier[];
}

export const CLOTHING_CATEGORIES = [
  {
    id: "mens",
    label: "Men's Wear",
    image: "/images/fashion/cat-mens.jpg",
  },
  {
    id: "womens",
    label: "Women's Wear",
    image: "/images/fashion/cat-womens.jpg",
  },
  {
    id: "tshirts",
    label: "T-Shirts",
    image: "/images/fashion/prod-oversized-tee.jpg",
  },
  {
    id: "hoodies",
    label: "Hoodies",
    image: "/images/fashion/cat-hoodies.jpg",
  },
  {
    id: "jackets",
    label: "Jackets",
    image: "/images/fashion/cat-jackets.jpg",
  },
  {
    id: "trousers",
    label: "Trousers",
    image: "/images/fashion/cat-trousers.jpg",
  },
];

export const PRODUCTS: Product[] = [
  {
    id: "shk-graphic-tee",
    slug: "shk-graphic-t-shirt",
    category: "tshirts",
    brand: "SHK Enterprises",
    title: "SHK Graphic T-Shirt",
    shortDesc: "240 GSM combed cotton oversized fit with signature luxury chest artwork.",
    description:
      "Crafted from 100% ring-spun 240 GSM combed cotton for a structured drape and ultra-soft handfeel. Finished with high-definition archival print and pre-shrunk enzyme wash so it holds its silhouette wash after wash.",
    price: 799,
    originalPrice: 1299,
    discount: 38,
    image: "/images/fashion/prod-graphic-tee.jpg",
    gallery: [
      "/images/fashion/prod-graphic-tee.jpg",
      "/images/fashion/hero-model.jpg",
    ],
    badge: "38% OFF",
    meta: "T-Shirts · Men's & Unisex",
    specs: ["240 GSM Cotton", "Relaxed Fit", "S – XXL", "Pre-Shrunk"],
    specDetails: {
      Fabric: "100% Combed Ring-Spun Cotton",
      Weight: "240 GSM Heavyweight Jersey",
      Fit: "Modern Relaxed Drop-Shoulder",
      Neckline: "Ribbed Crew Neck",
      Sizes: "S, M, L, XL, XXL",
      Care: "Cold Machine Wash Inside Out",
    },
    oemTag: "New Arrival",
    stock: 120,
    inStock: true,
    rating: 4.9,
    reviewsCount: 164,
    compatibleBikes: ["Size S", "Size M", "Size L", "Size XL", "Size XXL"],
    warranty: "7-Day Easy Return & Size Exchange",
    wholesaleTiers: [
      { minQty: 5, discountPercent: 10, pricePerUnit: 719 },
      { minQty: 15, discountPercent: 18, pricePerUnit: 655 },
      { minQty: 30, discountPercent: 25, pricePerUnit: 599 },
    ],
  },
  {
    id: "shk-oversized-tee",
    slug: "classic-oversized-tee",
    category: "tshirts",
    brand: "SHK Enterprises",
    title: "Classic Oversized Tee",
    shortDesc: "Warm champagne-toned heavyweight collared knit tee with minimal embroidery.",
    description:
      "Elevated everyday essential tailored in breathable double-knit cotton pique. Features a clean open collar, tonal SHK chest monogram, and boxy drape that transitions effortlessly from casual street to smart-casual layering.",
    price: 999,
    originalPrice: 1499,
    discount: 33,
    image: "/images/fashion/prod-oversized-tee.jpg",
    gallery: [
      "/images/fashion/prod-oversized-tee.jpg",
      "/images/fashion/about-boutique.jpg",
    ],
    badge: "33% OFF",
    meta: "T-Shirts · Essentials",
    specs: ["260 GSM Pique", "Champagne", "S – XXL", "Tonal Crest"],
    specDetails: {
      Fabric: "100% Breathable Cotton Pique",
      Weight: "260 GSM Structured Knit",
      Fit: "Boxy Oversized Silhouette",
      Color: "Warm Champagne Cream",
      Sizes: "S, M, L, XL, XXL",
      Care: "Gentle Cold Wash",
    },
    oemTag: "Bestseller",
    stock: 94,
    inStock: true,
    rating: 4.9,
    reviewsCount: 128,
    compatibleBikes: ["Size S", "Size M", "Size L", "Size XL", "Size XXL"],
    warranty: "7-Day Easy Return & Size Exchange",
    wholesaleTiers: [
      { minQty: 5, discountPercent: 10, pricePerUnit: 899 },
      { minQty: 15, discountPercent: 18, pricePerUnit: 819 },
      { minQty: 30, discountPercent: 25, pricePerUnit: 749 },
    ],
  },
  {
    id: "shk-essential-hoodie",
    slug: "essential-hoodie",
    category: "hoodies",
    brand: "SHK Enterprises",
    title: "Essential Hoodie",
    shortDesc: "420 GSM French terry luxury black hoodie with double-lined structured hood.",
    description:
      "Engineered from ultra-plush 420 GSM organic French terry cotton in deep Luxury Black. Features a no-drawstring double-lined architectural hood, ribbed cuffs, deep kangaroo pocket, and subtle tone-on-tone chest insignia.",
    price: 1299,
    originalPrice: 1899,
    discount: 32,
    image: "/images/fashion/cat-hoodies.jpg",
    gallery: [
      "/images/fashion/cat-hoodies.jpg",
      "/images/fashion/cat-mens.jpg",
    ],
    badge: "32% OFF",
    meta: "Hoodies · Winter Core",
    specs: ["420 GSM Terry", "Luxury Black", "S – XXL", "Double Hood"],
    specDetails: {
      Fabric: "100% French Terry Cotton",
      Weight: "420 GSM Heavyweight Fleece",
      Fit: "Relaxed Boxy Drop-Shoulder",
      Color: "Luxury Black",
      Sizes: "S, M, L, XL, XXL",
      Care: "Cold Wash, Dry Flat",
    },
    oemTag: "Top Pick",
    stock: 78,
    inStock: true,
    rating: 4.9,
    reviewsCount: 215,
    compatibleBikes: ["Size S", "Size M", "Size L", "Size XL", "Size XXL"],
    warranty: "7-Day Easy Return & Size Exchange",
    wholesaleTiers: [
      { minQty: 5, discountPercent: 10, pricePerUnit: 1169 },
      { minQty: 15, discountPercent: 18, pricePerUnit: 1065 },
      { minQty: 30, discountPercent: 25, pricePerUnit: 974 },
    ],
  },
  {
    id: "shk-denim-jacket",
    slug: "denim-jacket",
    category: "jackets",
    brand: "SHK Enterprises",
    title: "Denim Jacket",
    shortDesc: "13.5 oz indigo selvedge-inspired trucker jacket with antique brass hardware.",
    description:
      "A timeless wardrobe staple cut from rugged 13.5 oz washed indigo denim. Detailed with twin chest flap pockets, brushed brass shank buttons, reinforced contrast stitching, and an effortless modern tailored shoulder.",
    price: 1499,
    originalPrice: 2199,
    discount: 32,
    image: "/images/fashion/cat-jackets.jpg",
    gallery: [
      "/images/fashion/cat-jackets.jpg",
      "/images/fashion/promo-folded-stack.jpg",
    ],
    badge: "32% OFF",
    meta: "Jackets · Outerwear",
    specs: ["13.5 oz Denim", "Indigo Wash", "S – XXL", "Brass Trim"],
    specDetails: {
      Fabric: "100% Cotton Indigo Twill Denim",
      Weight: "13.5 oz Structured Denim",
      Fit: "Classic Tailored Trucker",
      Hardware: "Antique Brushed Brass Buttons",
      Sizes: "S, M, L, XL, XXL",
      Care: "Spot Clean or Cold Gentle Wash",
    },
    oemTag: "Limited Drop",
    stock: 56,
    inStock: true,
    rating: 4.8,
    reviewsCount: 92,
    compatibleBikes: ["Size S", "Size M", "Size L", "Size XL", "Size XXL"],
    warranty: "7-Day Easy Return & Size Exchange",
    wholesaleTiers: [
      { minQty: 5, discountPercent: 10, pricePerUnit: 1349 },
      { minQty: 15, discountPercent: 18, pricePerUnit: 1229 },
      { minQty: 30, discountPercent: 25, pricePerUnit: 1124 },
    ],
  },
  {
    id: "shk-utility-trousers",
    slug: "tailored-cargo-trousers",
    category: "trousers",
    brand: "SHK Enterprises",
    title: "Tailored Cargo Trousers",
    shortDesc: "Structured matte black cotton-twill utility trousers with tapered ankle.",
    description:
      "Designed for clean urban movement, these matte black trousers blend tailored chino structure with concealed bellows cargo pockets. Crafted in stretch-infused cotton twill for all-day breathability and crisp shape retention.",
    price: 1399,
    originalPrice: 1999,
    discount: 30,
    image: "/images/fashion/cat-trousers.jpg",
    gallery: [
      "/images/fashion/cat-trousers.jpg",
      "/images/fashion/about-boutique.jpg",
    ],
    badge: "30% OFF",
    meta: "Trousers · Street Tailored",
    specs: ["Stretch Twill", "Matte Black", "28 – 36", "6 Pockets"],
    specDetails: {
      Fabric: "98% Cotton Twill, 2% Elastane",
      Weight: "310 GSM Twill",
      Fit: "Relaxed Tapered Leg",
      Color: "Luxury Black",
      Sizes: "28, 30, 32, 34, 36",
      Care: "Machine Wash Cold",
    },
    oemTag: "Street Utility",
    stock: 68,
    inStock: true,
    rating: 4.8,
    reviewsCount: 79,
    compatibleBikes: ["Waist 28", "Waist 30", "Waist 32", "Waist 34", "Waist 36"],
    warranty: "7-Day Easy Return & Size Exchange",
    wholesaleTiers: [
      { minQty: 5, discountPercent: 10, pricePerUnit: 1259 },
      { minQty: 15, discountPercent: 18, pricePerUnit: 1147 },
      { minQty: 30, discountPercent: 25, pricePerUnit: 1049 },
    ],
  },
  {
    id: "shk-womens-relaxed-tee",
    slug: "womens-pure-white-relaxed-tee",
    category: "womens",
    brand: "SHK Enterprises",
    title: "Women's Pure White Relaxed Tee",
    shortDesc: "Crisp pure white heavyweight drop-shoulder tee with minimal SHK mark.",
    description:
      "Cut specifically for an effortless drape, this pure white 230 GSM organic cotton tee pairs minimalist luxury branding with breathable comfort. Built to pair seamlessly with tailored trousers or high-waisted denim.",
    price: 849,
    originalPrice: 1249,
    discount: 32,
    image: "/images/fashion/cat-womens.jpg",
    gallery: [
      "/images/fashion/cat-womens.jpg",
      "/images/fashion/about-boutique.jpg",
    ],
    badge: "32% OFF",
    meta: "Women's Wear · Essentials",
    specs: ["230 GSM Organic", "Pure White", "XS – XL", "Drop Shoulder"],
    specDetails: {
      Fabric: "100% Organic Combed Cotton",
      Weight: "230 GSM Soft Jersey",
      Fit: "Women's Relaxed Boxy Fit",
      Color: "Pure White",
      Sizes: "XS, S, M, L, XL",
      Care: "Gentle Cold Wash",
    },
    oemTag: "Women's Edit",
    stock: 85,
    inStock: true,
    rating: 4.9,
    reviewsCount: 112,
    compatibleBikes: ["Size XS", "Size S", "Size M", "Size L", "Size XL"],
    warranty: "7-Day Easy Return & Size Exchange",
    wholesaleTiers: [
      { minQty: 5, discountPercent: 10, pricePerUnit: 764 },
      { minQty: 15, discountPercent: 18, pricePerUnit: 696 },
      { minQty: 30, discountPercent: 25, pricePerUnit: 637 },
    ],
  },
  {
    id: "shk-mens-signature-tee",
    slug: "shk-signature-champagne-crest-tee",
    category: "mens",
    brand: "SHK Enterprises",
    title: "SHK Signature Crest Oversized Tee",
    shortDesc: "Editorial luxury black oversized tee with champagne embroidered SHK crest.",
    description:
      "Our flagship street-luxury silhouette featured in the Wear Your Attitude campaign. Heavyweight 250 GSM matte black jersey with precision champagne gold chest embroidery and structured collar rib.",
    price: 899,
    originalPrice: 1399,
    discount: 36,
    image: "/images/fashion/hero-model.jpg",
    gallery: [
      "/images/fashion/hero-model.jpg",
      "/images/fashion/prod-graphic-tee.jpg",
    ],
    badge: "36% OFF",
    meta: "Men's Wear · Signature",
    specs: ["250 GSM Cotton", "Champagne Crest", "S – XXL", "Campaign Edit"],
    specDetails: {
      Fabric: "100% Mercerized Cotton Jersey",
      Weight: "250 GSM Heavyweight",
      Fit: "Signature Drop-Shoulder",
      Embroidery: "Champagne Metallic Thread",
      Sizes: "S, M, L, XL, XXL",
      Care: "Cold Wash Inside Out",
    },
    oemTag: "Campaign Piece",
    stock: 110,
    inStock: true,
    rating: 5.0,
    reviewsCount: 189,
    compatibleBikes: ["Size S", "Size M", "Size L", "Size XL", "Size XXL"],
    warranty: "7-Day Easy Return & Size Exchange",
    wholesaleTiers: [
      { minQty: 5, discountPercent: 10, pricePerUnit: 809 },
      { minQty: 15, discountPercent: 18, pricePerUnit: 737 },
      { minQty: 30, discountPercent: 25, pricePerUnit: 674 },
    ],
  },
  {
    id: "shk-mens-noir-hoodie",
    slug: "shk-noir-street-hoodie",
    category: "mens",
    brand: "SHK Enterprises",
    title: "SHK Noir Street Hoodie",
    shortDesc: "Heavyweight brushed-fleece pullover hoodie in Luxury Black with champagne script.",
    description:
      "Built for crisp evenings and bold urban layering. The SHK Noir Street Hoodie combines a brushed interior fleece with a smooth matte exterior, accented with subtle champagne gold SHK branding.",
    price: 1499,
    originalPrice: 2199,
    discount: 32,
    image: "/images/fashion/cat-mens.jpg",
    gallery: [
      "/images/fashion/cat-mens.jpg",
      "/images/fashion/promo-folded-stack.jpg",
    ],
    badge: "32% OFF",
    meta: "Men's Wear · Hoodies",
    specs: ["440 GSM Fleece", "Brushed Soft", "S – XXL", "Gold Script"],
    specDetails: {
      Fabric: "85% Cotton, 15% Recycled Poly Fleece",
      Weight: "440 GSM Heavy Fleece",
      Fit: "Relaxed Street Fit",
      Color: "Luxury Black / Champagne",
      Sizes: "S, M, L, XL, XXL",
      Care: "Cold Machine Wash",
    },
    oemTag: "Winter Luxe",
    stock: 62,
    inStock: true,
    rating: 4.9,
    reviewsCount: 141,
    compatibleBikes: ["Size S", "Size M", "Size L", "Size XL", "Size XXL"],
    warranty: "7-Day Easy Return & Size Exchange",
    wholesaleTiers: [
      { minQty: 5, discountPercent: 10, pricePerUnit: 1349 },
      { minQty: 15, discountPercent: 18, pricePerUnit: 1229 },
      { minQty: 30, discountPercent: 25, pricePerUnit: 1124 },
    ],
  },
];
