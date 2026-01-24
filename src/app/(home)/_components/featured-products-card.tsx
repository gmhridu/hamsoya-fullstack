"use client";

import { FEATURED_PRODUCTS_QUERY } from "@/features/products/server/prefetch";
import { ProductCard } from "./product-card";
import { useProducts } from "@/features/products/hooks/use-products";
import { FeaturedProductsSkeleton } from "@/components/state-view-component";
import { FeaturedProductError } from "./featured-products";

export const FeaturedProductCard = () => {
  const { data, isError, isLoading } = useProducts(FEATURED_PRODUCTS_QUERY);

  if (isError) {
    return <FeaturedProductError />;
  }

  if (!data || isLoading) {
    return <FeaturedProductsSkeleton />;
  }

  return (
    <>
      {data.products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </>
  );
};
