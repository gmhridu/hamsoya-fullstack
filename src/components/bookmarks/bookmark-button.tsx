"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useBookmarkStore } from "@/store/use-bookmark-store";
import { Heart } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

interface BookmarkButtonProps {
  bookmarkCount: number;
}

export const BookmarkButton = ({ bookmarkCount }: BookmarkButtonProps) => {
  const totalBookmarks = useBookmarkStore(
    (state) => state.bookmarksProducts.length,
  );
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <Button
      variant="ghost"
      size="icon"
      className="relative hover:bg-primary/10 hidden sm:flex cursor-pointer"
      asChild
    >
      <Link href="/bookmarks" prefetch>
        <Heart className="size-5" />
        <Badge
          variant="destructive"
          className="absolute -right-1 -top-1 size-4 rounded-full p-0 text-xs font-semibold text-white flex items-center justify-center min-w-4 min-h-4 text-center"
          suppressHydrationWarning
        >
          {mounted ? totalBookmarks : bookmarkCount}
        </Badge>
      </Link>
    </Button>
  );
};
