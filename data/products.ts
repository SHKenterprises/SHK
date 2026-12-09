export interface WholesaleTier {
  minQty: number;
  discountPercent: number;
  pricePerUnit: number;
}

export interface Product {
  id: string;
  slug: string;
  category: "mens" | "oxford" | "linen" | "corduroy" | "slimfit" | "packs" | string;
  brand: string;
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
    image: "/images/polo-street-editorial.jpeg",
  },
  {
    id: "oxford",
    label: "Oxford Shirts",
    image: "/images/hackett-white-shirt.jpeg",
  },
  {
    id: "linen",
    label: "Linen Shirts",
    image: "/images/polo-linen-grid.jpeg",
  },
  {
    id: "corduroy",
    label: "Corduroy Shirts",
    image: "/images/ck-corduroy-shirt.jpeg",
  },
  {
    id: "slimfit",
    label: "Slim Fit",
    image: "/images/polo-slimfit-shirt.jpeg",
  },
  {
    id: "packs",
    label: "Signature Edit",
    image: "/images/hackett-shirts-wood.jpeg",
  },
];

export const PRODUCTS: Product[] = [
  {
    id: "shk-hackett-white",
    slug: "hackett-london-white-oxford-shirt",
    category: "oxford",
    brand: "SHK Enterprises",
    title: "Hackett London White Oxford Shirt",
    shortDesc: "Crisp button-down collar cotton Oxford shirt with signature chest emblem.",
    description:
      "Tailored from breathable 100% long-staple cotton Oxford weave in Pure White. Detailed with a structured button-down collar, mother-of-pearl style buttons, and clean embroidered chest crest for timeless everyday polish.",
    price: 1499,
    originalPrice: 2199,
    discount: 32,
    image: "/images/hackett-white-shirt.jpeg",
    gallery: [
      "/images/hackett-white-shirt.jpeg",
      "/images/hackett-shirts-wood.jpeg",
    ],
    badge: "32% OFF",
    meta: "Oxford Shirts · Men's",
    specs: ["100% Cotton", "Button-Down Collar", "S – XXL", "Regular Tailored"],
    specDetails: {
      Fabric: "100% Combed Cotton Oxford",
      Collar: "Structured Button-Down",
      Fit: "Modern Tailored Fit",
      Color: "Pure White",
      Sizes: "S, M, L, XL, XXL",
      Care: "Cold Machine Wash",
    },
    oemTag: "New Arrival",
    stock: 95,
    inStock: true,
    rating: 4.9,
    reviewsCount: 164,
    compatibleBikes: ["Size S", "Size M", "Size L", "Size XL", "Size XXL"],
    warranty: "7-Day Easy Return & Size Exchange",
    wholesaleTiers: [
      { minQty: 5, discountPercent: 10, pricePerUnit: 1349 },
      { minQty: 15, discountPercent: 18, pricePerUnit: 1229 },
      { minQty: 30, discountPercent: 25, pricePerUnit: 1124 },
    ],
  },
  {
    id: "shk-ck-corduroy",
    slug: "calvin-klein-premium-corduroy-shirt",
    category: "corduroy",
    brand: "SHK Enterprises",
    title: "Calvin Klein Corduroy Shirt",
    shortDesc: "Soft-touch breathable fine-wale corduroy shirt in sage green & 5 shades.",
    description:
      "Crafted from imported fine-wale cotton corduroy engineered for a plush soft handfeel and lasting structure. Features a classic spread collar, tonal chest embroidery, and durable button cuffs.",
    price: 1699,
    originalPrice: 2499,
    discount: 32,
    image: "/images/ck-corduroy-shirt.jpeg",
    gallery: [
      "/images/ck-corduroy-shirt.jpeg",
      "/images/hackett-shirts-wood.jpeg",
    ],
    badge: "32% OFF",
    meta: "Corduroy · Men's Wear",
    specs: ["Fine-Wale Corduroy", "Soft Touch", "S – XXL", "5 Colors"],
    specDetails: {
      Fabric: "100% Premium Cotton Corduroy",
      Texture: "Fine-Wale Soft Rib",
      Fit: "Smart Casual Tailored",
      Color: "Sage Green / White / Gray / Maroon / Black",
      Sizes: "S, M, L, XL, XXL",
      Care: "Gentle Cold Wash",
    },
    oemTag: "Bestseller",
    stock: 74,
    inStock: true,
    rating: 4.9,
    reviewsCount: 142,
    compatibleBikes: ["Size S", "Size M", "Size L", "Size XL", "Size XXL"],
    warranty: "7-Day Easy Return & Size Exchange",
    wholesaleTiers: [
      { minQty: 5, discountPercent: 10, pricePerUnit: 1529 },
      { minQty: 15, discountPercent: 18, pricePerUnit: 1393 },
      { minQty: 30, discountPercent: 25, pricePerUnit: 1274 },
    ],
  },
  {
    id: "shk-polo-linen-street",
    slug: "polo-sea-green-linen-shirt",
    category: "linen",
    brand: "SHK Enterprises",
    title: "Polo Sea Green Linen Shirt",
    shortDesc: "Breathable linen-cotton button-down shirt built for sharp summer elegance.",
    description:
      "Woven from lightweight textured linen-cotton blend in refreshing sea green. Designed with a classic button-down collar, crisp rolled-sleeve proportion, and signature chest pony embroidery.",
    price: 1599,
    originalPrice: 2399,
    discount: 33,
    image: "/images/polo-street-editorial.jpeg",
    gallery: [
      "/images/polo-street-editorial.jpeg",
      "/images/polo-slimfit-shirt.jpeg",
      "/images/polo-linen-grid.jpeg",
    ],
    badge: "33% OFF",
    meta: "Linen Shirts · Top Pick",
    specs: ["Linen Blend", "Breathable", "S – XXL", "Sea Green"],
    specDetails: {
      Fabric: "Textured Linen-Cotton Blend",
      Collar: "Button-Down Collar",
      Fit: "Modern Slim Tailored",
      Color: "Sea Green",
      Sizes: "S, M, L, XL, XXL",
      Care: "Cold Gentle Wash",
    },
    oemTag: "Top Pick",
    stock: 82,
    inStock: true,
    rating: 5.0,
    reviewsCount: 198,
    compatibleBikes: ["Size S", "Size M", "Size L", "Size XL", "Size XXL"],
    warranty: "7-Day Easy Return & Size Exchange",
    wholesaleTiers: [
      { minQty: 5, discountPercent: 10, pricePerUnit: 1439 },
      { minQty: 15, discountPercent: 18, pricePerUnit: 1311 },
      { minQty: 30, discountPercent: 25, pricePerUnit: 1199 },
    ],
  },
  {
    id: "shk-polo-linen-grid",
    slug: "polo-linen-signature-8-shades",
    category: "linen",
    brand: "SHK Enterprises",
    title: "Polo Linen Signature Edit",
    shortDesc: "Curated 8-colorway linen & chambray button-down collection.",
    description:
      "Our signature Polo linen and chambray shirt lineup spanning slate blue, rust terracotta, powder rose, olive, cream, and deep espresso. Tailored for effortless pairing with chinos or denim.",
    price: 1499,
    originalPrice: 2199,
    discount: 32,
    image: "/images/polo-linen-grid.jpeg",
    gallery: [
      "/images/polo-linen-grid.jpeg",
      "/images/polo-shirts-stone.jpeg",
    ],
    badge: "32% OFF",
    meta: "Linen Shirts · 8 Shades",
    specs: ["Pure Linen Blend", "8 Shades", "S – XXL", "Lightweight"],
    specDetails: {
      Fabric: "Breathable Linen-Cotton",
      Collar: "Classic Button-Down",
      Fit: "Custom Tailored Fit",
      Shades: "8 Curated Colorways",
      Sizes: "S, M, L, XL, XXL",
      Care: "Cold Machine Wash",
    },
    oemTag: "New Arrival",
    stock: 88,
    inStock: true,
    rating: 4.9,
    reviewsCount: 134,
    compatibleBikes: ["Size S", "Size M", "Size L", "Size XL", "Size XXL"],
    warranty: "7-Day Easy Return & Size Exchange",
    wholesaleTiers: [
      { minQty: 5, discountPercent: 10, pricePerUnit: 1349 },
      { minQty: 15, discountPercent: 18, pricePerUnit: 1229 },
      { minQty: 30, discountPercent: 25, pricePerUnit: 1124 },
    ],
  },
  {
    id: "shk-hackett-heritage",
    slug: "hackett-heritage-oxford-collection",
    category: "packs",
    brand: "SHK Enterprises",
    title: "Hackett Heritage Oxford Shirt",
    shortDesc: "Rich brushed-cotton button-downs across 9 timeless earthy & monochrome tones.",
    description:
      "Precision-cut Hackett London Oxford button-downs available in espresso, olive, forest green, champagne sand, crisp white, charcoal, and luxury black. Engineered with dual-stitch seams and crisp collar roll.",
    price: 1399,
    originalPrice: 1999,
    discount: 30,
    image: "/images/hackett-shirts-wood.jpeg",
    gallery: [
      "/images/hackett-shirts-wood.jpeg",
      "/images/hackett-white-shirt.jpeg",
    ],
    badge: "30% OFF",
    meta: "Signature Edit · 9 Shades",
    specs: ["Brushed Cotton", "9 Shades", "S – XXL", "Button-Down"],
    specDetails: {
      Fabric: "100% Heavyweight Brushed Cotton",
      Collar: "Button-Down Oxford",
      Fit: "Tailored Smart Fit",
      Shades: "9 Signature Tones",
      Sizes: "S, M, L, XL, XXL",
      Care: "Cold Wash Inside Out",
    },
    oemTag: "Limited Drop",
    stock: 90,
    inStock: true,
    rating: 4.9,
    reviewsCount: 156,
    compatibleBikes: ["Size S", "Size M", "Size L", "Size XL", "Size XXL"],
    warranty: "7-Day Easy Return & Size Exchange",
    wholesaleTiers: [
      { minQty: 5, discountPercent: 10, pricePerUnit: 1259 },
      { minQty: 15, discountPercent: 18, pricePerUnit: 1147 },
      { minQty: 30, discountPercent: 25, pricePerUnit: 1049 },
    ],
  },
  {
    id: "shk-polo-slimfit",
    slug: "polo-slim-fit-linen-shirt",
    category: "slimfit",
    brand: "SHK Enterprises",
    title: "Polo Slim Fit Linen Shirt",
    shortDesc: "Modern slim-fit textured linen blend with button-down collar & logo embroidery.",
    description:
      "Cut for a sharp modern silhouette without sacrificing breathability. Features textured sea-green linen weave, pearlized buttons, and reinforced collar points for all-day crispness.",
    price: 1549,
    originalPrice: 2299,
    discount: 33,
    image: "/images/polo-slimfit-shirt.jpeg",
    gallery: [
      "/images/polo-slimfit-shirt.jpeg",
      "/images/polo-street-editorial.jpeg",
    ],
    badge: "33% OFF",
    meta: "Slim Fit · Linen Blend",
    specs: ["Slim Fit", "Linen Blend", "S – XXL", "Embroidered"],
    specDetails: {
      Fabric: "Textured Linen Blend",
      Collar: "Button-Down",
      Fit: "Sharp Slim Fit",
      Color: "Sea Green",
      Sizes: "S, M, L, XL, XXL",
      Care: "Gentle Cold Wash",
    },
    oemTag: "Sharp Look",
    stock: 70,
    inStock: true,
    rating: 4.8,
    reviewsCount: 118,
    compatibleBikes: ["Size S", "Size M", "Size L", "Size XL", "Size XXL"],
    warranty: "7-Day Easy Return & Size Exchange",
    wholesaleTiers: [
      { minQty: 5, discountPercent: 10, pricePerUnit: 1394 },
      { minQty: 15, discountPercent: 18, pricePerUnit: 1270 },
      { minQty: 30, discountPercent: 25, pricePerUnit: 1162 },
    ],
  },
  {
    id: "shk-polo-stone-pack",
    slug: "polo-classic-washed-cotton-shirt",
    category: "mens",
    brand: "SHK Enterprises",
    title: "Polo Classic Washed Shirt",
    shortDesc: "Garment-washed Oxford & linen shirts across 9 pastel & dark tones.",
    description:
      "Enzyme-washed for an effortlessly broken-in feel from day one. Available in denim slate, sky blue, oat cream, burnt sienna, dusty rose, olive moss, aqua, and deep plum-black.",
    price: 1299,
    originalPrice: 1899,
    discount: 32,
    image: "/images/polo-shirts-stone.jpeg",
    gallery: [
      "/images/polo-shirts-stone.jpeg",
      "/images/polo-linen-grid.jpeg",
    ],
    badge: "32% OFF",
    meta: "Men's Wear · Washed Cotton",
    specs: ["Garment Washed", "9 Shades", "S – XXL", "Breathable"],
    specDetails: {
      Fabric: "100% Washed Cotton Linen",
      Collar: "Button-Down",
      Fit: "Classic Relaxed Fit",
      Shades: "9 Curated Tones",
      Sizes: "S, M, L, XL, XXL",
      Care: "Machine Wash Cold",
    },
    oemTag: "Everyday Core",
    stock: 115,
    inStock: true,
    rating: 4.9,
    reviewsCount: 175,
    compatibleBikes: ["Size S", "Size M", "Size L", "Size XL", "Size XXL"],
    warranty: "7-Day Easy Return & Size Exchange",
    wholesaleTiers: [
      { minQty: 5, discountPercent: 10, pricePerUnit: 1169 },
      { minQty: 15, discountPercent: 18, pricePerUnit: 1065 },
      { minQty: 30, discountPercent: 25, pricePerUnit: 974 },
    ],
  },
];
