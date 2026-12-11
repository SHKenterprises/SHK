import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PRODUCTS } from "@/data/products";
import { getProductRecordBySlug, listProducts } from "@/lib/productStore";
import { ProductPageClient } from "./ProductPageClient";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product =
    (await getProductRecordBySlug(slug)) || PRODUCTS.find((p) => p.slug === slug);

  if (!product) {
    return {
      title: "Product Not Found | SHK ENTERPRISES",
    };
  }

  return {
    title: `${product.title} - Price ₹${product.price} | SHK ENTERPRISES`,
    description: product.description,
    openGraph: {
      title: product.title,
      description: product.description,
      images: product.image
        ? [
            {
              url: product.image,
              width: 800,
              height: 600,
              alt: product.title,
            },
          ]
        : [],
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product =
    (await getProductRecordBySlug(slug)) || PRODUCTS.find((p) => p.slug === slug);

  if (!product) {
    notFound();
  }

  const { products: allProds } = await listProducts({ activeOnly: true });

  const sameBrandOrCat = allProds.filter(
    (p) => p.id !== product.id && (p.category === product.category || p.brand === product.brand)
  );
  const otherPopular = allProds.filter(
    (p) => p.id !== product.id && p.category !== product.category && p.brand !== product.brand
  );
  const relatedProducts = [...sameBrandOrCat, ...otherPopular].slice(0, 4);

  return <ProductPageClient product={product} relatedProducts={relatedProducts} />;
}
