import { trpc } from "@/trpc/server";
import { inferInput } from "@trpc/tanstack-react-query";

type Input = inferInput<typeof trpc.category.getCategory>;

export const prefetchCategories = (params: Input) => {
  return trpc.category.getCategory.queryOptions(params);
};
