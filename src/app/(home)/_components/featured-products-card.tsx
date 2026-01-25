"use client";

import { useSuspenseFeaturedProducts } from "@/features/products/hooks/use-products";
import { ProductCard } from "./product-card";

interface FeaturedProductsCardProps {
  initialCartCount?: number;
  initialBookmarkCount?: number;
}

export const FeaturedProductCard = ({
  initialCartCount,
  initialBookmarkCount,
}: FeaturedProductsCardProps) => {
  const { data } = useSuspenseFeaturedProducts();

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {data.products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          initialCartCount={initialCartCount}
          initialBookmarkCount={initialBookmarkCount}
        />
      ))}
    </div>
  );
};
