import { prefetch, trpc } from "@/trpc/server";
import { inferInput } from "@trpc/tanstack-react-query";

type Input = inferInput<typeof trpc.category.getCategory>;

export const prefetchCategories = async (params: Input) => {
  return prefetch(trpc.category.getCategory.queryOptions(params));
};
