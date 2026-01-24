"use client";

import { ProductCard } from "@/app/(home)/_components/product-card";
import { FeaturedProductsSkeleton } from "@/components/state-view-component";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useBookmarkStore } from "@/store/use-bookmark-store";
import {
  GridIcon,
  HeartIcon,
  ListIcon,
  ShoppingBagIcon,
  Trash2Icon,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

interface BookmarkClientProps {
  bookmarkCount: number;
}

export const BookmarkClient = ({
  bookmarkCount: initialBookmarkCount,
}: BookmarkClientProps) => {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [mounted, setMounted] = useState(false);

  const bookmarks = useBookmarkStore((s) => s.bookmarksProducts);
  const clearBookmarks = useBookmarkStore((s) => s.clearBookmarks);

  const bookmarkCount = bookmarks.length;

  useEffect(() => {
    setMounted(true);
  }, []);

  const displayBookmarks = bookmarks;

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-serif font-bold mb-2">
              My Bookmarks
            </h1>
            <p className="text-muted-foreground">
              {(mounted ? bookmarkCount : initialBookmarkCount) > 0
                ? `${mounted ? bookmarkCount : initialBookmarkCount} saved products`
                : "No bookmarked products yet"}
            </p>
          </div>

          {(mounted ? bookmarkCount : initialBookmarkCount) > 0 && (
            <div className="flex gap-2">
              <div className="flex gap-1 border rounded-lg p-1">
                <Button
                  size="sm"
                  variant={viewMode === "grid" ? "default" : "ghost"}
                  onClick={() => setViewMode("grid")}
                >
                  <GridIcon className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant={viewMode === "list" ? "default" : "ghost"}
                  onClick={() => setViewMode("list")}
                >
                  <ListIcon className="h-4 w-4" />
                </Button>
              </div>

              <Button
                size="lg"
                variant="outline"
                onClick={clearBookmarks}
                className="text-destructive"
              >
                <Trash2Icon className="h-4 w-4 mr-2" />
                Clear
              </Button>
            </div>
          )}
        </div>

        {(mounted ? bookmarkCount : initialBookmarkCount) > 0 && (
          <Badge variant="outline">
            <HeartIcon className="h-3 w-3 mr-1 fill-red-500" />
            {mounted ? bookmarkCount : initialBookmarkCount} Bookmarked
          </Badge>
        )}
      </div>

      {/* Content */}
      <div suppressHydrationWarning>
        {(mounted ? bookmarkCount : initialBookmarkCount) === 0 ? (
          <div className="text-center py-16">
          <div className="max-w-md mx-auto">
            <div className="mb-6">
              <HeartIcon className="h-16 w-16 text-muted-foreground/50 mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-2">No Bookmarks Yet</h2>
              <p className="text-muted-foreground">
                Start exploring our products and bookmark your favorites to see them here.
              </p>
            </div>

            <div className="space-y-4">
              <Button asChild size="lg">
                <Link href="/products">
                  <ShoppingBagIcon className="mr-2 h-5 w-5" />
                  Browse Products
                </Link>
              </Button>

              <div className="text-sm text-muted-foreground">
                <p>💡 Tip: Click the heart icon on any product to bookmark it</p>
              </div>
            </div>
          </div>
        </div>
        ) : (
          <div
            className={cn(
              "grid gap-6",
              viewMode === "grid"
                ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
                : "grid-cols-1",
            )}
          >
            {!mounted ? (
              <FeaturedProductsSkeleton />
            ) : (
              displayBookmarks.map((product) => (
                <ProductCard key={product.id} product={product}
                className={viewMode === 'list' ? 'flex-row' : ''}
                />
              ))
            )}
          </div>
        )}

        {/* Call to Action */}
        {(mounted ? bookmarkCount : initialBookmarkCount) > 0 && (
          <div className="mt-12 text-center">
            <Card className="max-w-md mx-auto">
              <CardContent className="p-6">
                <h3 className="font-semibold mb-2">Ready to Order?</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Add your bookmarked items to cart.
                </p>
                <Button asChild className="w-full">
                  <Link href="/products">Continue Shopping</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};
