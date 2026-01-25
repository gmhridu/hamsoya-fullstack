import {
  ErrorView,
  FeaturedProductsSkeleton,
} from "@/components/state-view-component";
import { Button } from "@/components/ui/button";
import { prefetchProducts } from "@/features/products/server/prefetch";
import { HydrateClient, trpc } from "@/trpc/server";
import { inferInput } from "@trpc/tanstack-react-query";
import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { FeaturedProductCard } from "./featured-products-card";
import { getInitialCartBookmarkState } from "@/lib/server/cart-bookmark-cookies";

type FeaturedProductsProps = {
  searchParams: inferInput<typeof trpc.product.get>;
};

export const FeaturedProductError = () => {
  return (
    <div className="col-span-full flex min-h-80 items-center justify-center">
      <ErrorView message="Failed to load featured products" />
    </div>
  );
};

export const FeaturedProductsLoading = () => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      <FeaturedProductsSkeleton />
    </div>
  );
};

export const FeaturedProducts = async ({
  searchParams,
}: FeaturedProductsProps) => {
  await prefetchProducts(searchParams);

  const { cartCount, bookmarkCount } = await getInitialCartBookmarkState();

  return (
    <section className="py-16 bg-muted/30">
      <div className="container mx-auto">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-12">
          <div>
            <h2 className="text-3xl md:text-4xl font-serif font-bold mb-4">
              Featured Products
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl">
              Handpicked premium products that represent the best of our
              collection. Each item is carefully selected for its exceptional
              quality and authentic taste.
            </p>
          </div>
          <Button asChild variant="outline" className="mt-4 md:mt-0">
            <Link href="/products">
              View All Products
              <ArrowRightIcon className="ml-2 size-4" />
            </Link>
          </Button>
        </div>

        <HydrateClient>
          <ErrorBoundary fallback={<FeaturedProductError />}>
            <Suspense fallback={<FeaturedProductsLoading />}>
              <FeaturedProductCard
                initialBookmarkCount={bookmarkCount}
                initialCartCount={cartCount}
              />
            </Suspense>
          </ErrorBoundary>
        </HydrateClient>

        {/* Call to Action */}
        <div className="mt-12 text-center">
          <div className="bg-linear-to-r from-primary to-accent p-8 rounded-2xl text-white">
            <h3 className="text-2xl font-serif font-bold mb-2">
              Pre-Order Your Favorites
            </h3>
            <p className="text-primary-foreground/90 mb-6 max-w-md mx-auto">
              Secure your order today and enjoy fresh, premium quality products
              delivered right to your doorstep with cash on delivery.
            </p>

            <Button asChild size="lg" variant="secondary">
              <Link href="/products">Start Shopping</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};
