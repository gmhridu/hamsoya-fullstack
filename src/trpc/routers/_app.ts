import { createTRPCRouter } from "@/trpc/init";
import { authRouters } from "@/features/auth/server/router";
import { categoryRouters } from "@/features/category/server/router";
import { productRouters } from "@/features/products/server/router";

export const appRouter = createTRPCRouter({
  auth: authRouters,
  category: categoryRouters,
  product: productRouters,
});

// export type definition of API
export type AppRouter = typeof appRouter;
