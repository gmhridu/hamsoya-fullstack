"use client";

import { useCartStore } from "@/store/use-cart-store";
import { useEffect, useState } from "react";

export const useCartHydration = () => {
  const hydrated = useCartStore((state) => state.isHydrated);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return mounted && hydrated;
};
