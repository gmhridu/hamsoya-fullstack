import {
  ErrorView,
  LoadingSkeletonView,
} from "@/components/state-view-component";
import { prefetchCategories } from "@/features/category/server/prefetch";
import { HydrateClient, trpc } from "@/trpc/server";
import { inferInput } from "@trpc/tanstack-react-query";
import { Suspense } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { CategorySuspense } from "./category-suspense";

type CategoryGridClientProps = {
  searchParams: inferInput<typeof trpc.category.getCategory>;
};

export const CategoryError = () => {
  return (
    <div className="col-span-full flex min-h-80 items-center justify-center">
      <ErrorView message="Failed to load categories" />
    </div>
  );
};

export const CategoryLoading = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <LoadingSkeletonView />
    </div>
  );
};

export const CategoryGridClient = async ({
  searchParams,
}: CategoryGridClientProps) => {
  await prefetchCategories(searchParams);

  return (
    <section className="py-16 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-serif font-bold mb-4">
            Shop by Category
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Discover our carefully curated selection of premium organic
            products, each category offering the finest quality and authentic
            taste.
          </p>
        </div>

        <HydrateClient>
          <ErrorBoundary fallback={<CategoryError />}>
            <Suspense fallback={<CategoryLoading />}>
              <CategorySuspense />
            </Suspense>
          </ErrorBoundary>
        </HydrateClient>

        {/* Featured Category Highlight */}
        <div className="mt-12 text-center">
          <div className="inline-flex items-center gap-2 px-6 py-3 bg-primary/15 border border-primary/20 rounded-full shadow-sm hover:bg-primary/20 transition-colors duration-300">
            <span className="text-sm font-medium text-primary">
              ✨ All products are 100% organic and naturally sourced
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
