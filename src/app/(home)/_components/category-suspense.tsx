"use client";

import { useSuspenseCategory } from "@/features/category/hooks/use-category";
import { CategoryCard } from "./category-card";

export const CategorySuspense = () => {
  const { data } = useSuspenseCategory();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {data.categories.map((category) => (
        <CategoryCard key={category.id} category={category} />
      ))}
    </div>
  );
};
