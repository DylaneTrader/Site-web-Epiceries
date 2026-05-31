"use client";

/**
 * FeaturedWrapper — client wrapper for CategorySection
 * (needed because CategorySection uses GSAP / browser APIs).
 */
import { useRouter } from "next/navigation";
import CategorySection from "@/components/ui/CategorySection";
import type { Category } from "@/types";

export default function FeaturedWrapper({ categories }: { categories: Category[] }) {
  const router = useRouter();

  const handleCategorySelect = (slug: string) => {
    router.push(`/products?category=${slug}`);
  };

  return <CategorySection categories={categories} onSelect={handleCategorySelect} />;
}
