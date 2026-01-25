import { cookies } from "next/headers";

export const getInitialCartBookmarkState = async () => {
  const cookieStore = await cookies();

  const bookmarkCount = Number(cookieStore.get("bm_count")?.value ?? "0");
  const cartCount = Number(cookieStore.get("cart_count")?.value ?? "0");

  return {
    bookmarkCount,
    cartCount,
  };
};
