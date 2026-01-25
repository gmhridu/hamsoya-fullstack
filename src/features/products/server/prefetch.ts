import { prefetch, trpc } from "@/trpc/server";
import { inferInput } from "@trpc/tanstack-react-query";

type Input = inferInput<typeof trpc.product.get>;

export const prefetchProducts = async (params: Input) => {
  return prefetch(trpc.product.get.queryOptions(params));
};
