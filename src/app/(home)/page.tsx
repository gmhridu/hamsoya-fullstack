import {
  CategoryGridClient,
  FeaturedProducts,
  HeroSection,
  PreOrderGuide,
  ReviewsCarousel,
  UPSHighlights,
} from "@/app/(home)/_components";
import { categoryParamsCache } from "@/features/category/server/params";
import { SearchParams } from "nuqs/server";
import { DEFAULT_CATEGORY_QUERY } from "@/features/category/constants";

type Props = {
  searchParams: Promise<SearchParams>;
};

export default async function Home({ searchParams }: Props) {
  const sp = await searchParams;
  const categoryParsed = categoryParamsCache.parse(sp);
  const categoryParams = {
    ...DEFAULT_CATEGORY_QUERY,
    ...categoryParsed,
    is_active: true,
  };

  return (
    <>
      <HeroSection />
      <CategoryGridClient searchParams={categoryParams} />
      <FeaturedProducts />
      <UPSHighlights />
      <PreOrderGuide />
      <ReviewsCarousel />
    </>
  );
}
