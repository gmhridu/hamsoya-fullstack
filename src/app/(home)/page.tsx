import {
  CategoryGridClient,
  FeaturedProducts,
  HeroSection,
  PreOrderGuide,
  ReviewsCarousel,
  UPSHighlights,
} from "@/app/(home)/_components";
import { DEFAULT_CATEGORY_QUERY } from "@/features/category/constants";
import { categoryParamsCache } from "@/features/category/server/params";
import { FEATURED_PRODUCTS_QUERY } from "@/features/products/constants";
import { productParamsCache } from "@/features/products/server/params";
import { SearchParams } from "nuqs/server";

type Props = {
  searchParams: Promise<SearchParams>;
};

export default async function Home({ searchParams }: Props) {
  const sp = await searchParams;
  const categoryParsed = categoryParamsCache.parse(sp);

  // Validate and cast params to the correct types
  const categoryParams = {
    ...DEFAULT_CATEGORY_QUERY,
    ...categoryParsed,
    sorted_by: (
      [
        "name",
        "created_at",
        "updated_at",
        "is_active",
        "product_count",
      ] as const
    ).includes(categoryParsed.sorted_by as any)
      ? categoryParsed.sorted_by
      : DEFAULT_CATEGORY_QUERY.sorted_by,
    sort_order: (["asc", "desc"] as const).includes(
      categoryParsed.sort_order as any,
    )
      ? categoryParsed.sort_order
      : DEFAULT_CATEGORY_QUERY.sort_order,
  } as any;

  const productParsed = productParamsCache.parse(sp);

  const productParams = {
    ...FEATURED_PRODUCTS_QUERY,
    ...productParsed,
  };

  return (
    <>
      <HeroSection />
      <CategoryGridClient searchParams={categoryParams} />
      <FeaturedProducts searchParams={productParams} />
      <UPSHighlights />
      <PreOrderGuide />
      <ReviewsCarousel />
    </>
  );
}
