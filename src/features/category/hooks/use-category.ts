import { AdminCategoryFilterSchema } from "@/features/category/interface/category.interface";
import { useTRPC } from "@/trpc/client";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import z from "zod";
import { useCategoryParams } from "./use-category-params";

export type CategoryFilterInput = z.infer<typeof AdminCategoryFilterSchema>;

export const useSuspenseCategory = () => {
  const trpc = useTRPC();
  const [params] = useCategoryParams();

  return useSuspenseQuery(trpc.category.getCategory.queryOptions(params));
};
