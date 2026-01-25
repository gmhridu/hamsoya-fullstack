import { GetProductSchema } from "@/features/products/interface/products.interface";
import { useTRPC } from "@/trpc/client";
import { useSuspenseQuery } from "@tanstack/react-query";
import z from "zod";
import { FEATURED_PRODUCTS_QUERY } from "../constants";

export type ProductFilterInput = z.infer<typeof GetProductSchema>;

export const useSuspenseFeaturedProducts = () => {
  const trpc = useTRPC();

  return useSuspenseQuery(
    trpc.product.get.queryOptions(FEATURED_PRODUCTS_QUERY),
  );
};
