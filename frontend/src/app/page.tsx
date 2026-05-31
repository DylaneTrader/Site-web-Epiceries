/**
 * Home page — Server Component.
 * Fetches featured products + categories via SSR for SEO.
 */
import HeroBanner from "@/components/ui/HeroBanner";
import CategorySection from "@/components/ui/CategorySection";
import SpiceMarketSection from "@/components/ui/SpiceMarketSection";
import SupplierCTA from "@/components/ui/SupplierCTA";
import ProductGrid from "@/components/products/ProductGrid";
import FeaturedWrapper from "@/components/products/FeaturedWrapper";
import type { Category, Product } from "@/types";

async function getFeatured(): Promise<Product[]> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/products/featured/`,
      { next: { revalidate: 300 } }  // ISR every 5 min
    );
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

async function getCategories(): Promise<Category[]> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/products/categories/`,
      { next: { revalidate: 600 } }
    );
    if (!res.ok) return [];
    const data = await res.json();
    // L'API peut retourner un objet paginé {results: [...]} ou un tableau direct
    return Array.isArray(data) ? data : (data.results ?? []);
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const [featured, categories] = await Promise.all([getFeatured(), getCategories()]);

  return (
    <>
      {/* GSAP parallax hero */}
      <HeroBanner />

      {/* Categories — ScrollTrigger reveal with gradient colors */}
      <FeaturedWrapper categories={categories} />

      {/* Mid-page parallax stats band */}
      <SpiceMarketSection />

      {/* Featured products */}
      <section id="catalog" className="mx-auto max-w-7xl px-4 py-16">
        <div className="mb-8 flex items-baseline justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-500">À la une</p>
            <h2 className="mt-1 font-display text-3xl font-bold text-stone-800">
              Produits en vedette
            </h2>
          </div>
          <a href="/products" className="text-sm font-semibold text-brand-500 hover:underline">
            Voir tout →
          </a>
        </div>
        <ProductGrid products={featured} />
      </section>

      {/* Supplier CTA */}
      <SupplierCTA />
    </>
  );
}
