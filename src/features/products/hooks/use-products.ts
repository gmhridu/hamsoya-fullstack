import z from "zod";
import { useTRPC } from "@/trpc/client";
import { useQuery } from "@tanstack/react-query";
import { GetProductSchema } from "@/features/products/interface/products.interface";

type ProductFilterInput = z.infer<typeof GetProductSchema>;

export const useProducts = (filters: ProductFilterInput) => {
  const trpc = useTRPC();
  return useQuery(trpc.product.get.queryOptions(filters));
};
