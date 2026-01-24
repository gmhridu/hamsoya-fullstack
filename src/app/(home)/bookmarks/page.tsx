import { BookmarkClient } from "@/app/(home)/bookmarks/_components/bookmark-client";
import { cookies } from "next/headers";

export default async function BookmarksPage() {
  const cookieStore = await cookies();
  const bookmarkCount = Number(cookieStore.get("bm_count")?.value ?? 0);

  return <BookmarkClient bookmarkCount={bookmarkCount} />;
}
