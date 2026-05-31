/**
 * /products — SSR product catalog with filtering.
 * Passes searchParams to Django API for server-side filtering (SEO-friendly).
 */
import type { Metadata } from "next";
import ProductGrid from "@/components/products/ProductGrid";
import type { PaginatedResponse, Product } from "@/types";

interface Props {
  searchParams: Promise<{ category?: string; search?: string; page?: string }>;
}

export const metadata: Metadata = {
  title: "Catalogue — Épices & Store",
};

async function getProducts(params: Record<string, string>): Promise<PaginatedResponse<Product>> {
  const qs = new URLSearchParams(params).toString();
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/products/?${qs}`,
    { next: { revalidate: 120 } }
  );
  if (!res.ok) return { count: 0, next: null, previous: null, results: [] };
  return res.json();
}

export default async function ProductsPage({ searchParams }: Props) {
  const params = await searchParams;
  const apiParams: Record<string, string> = {};
  if (params.category) apiParams.category = params.category;
  if (params.search) apiParams.search = params.search;
  if (params.page) apiParams.page = params.page;

  const data = await getProducts(apiParams);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="font-display text-3xl font-bold text-stone-800">
          {params.category ? `Catégorie : ${params.category}` : "Tous nos produits"}
        </h1>
        <span className="text-sm text-stone-400">{data.count} produits</span>
      </div>

      <ProductGrid products={data.results} />

      {/* Pagination */}
      <div className="mt-10 flex justify-center gap-3">
        {data.previous && (
          <a
            href={`/products?page=${parseInt(params.page ?? "1") - 1}`}
            className="rounded-xl border border-stone-200 px-4 py-2 text-sm hover:bg-stone-50"
          >
            ← Précédent
          </a>
        )}
        {data.next && (
          <a
            href={`/products?page=${parseInt(params.page ?? "1") + 1}`}
            className="rounded-xl bg-brand-500 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600"
          >
            Suivant →
          </a>
        )}
      </div>
    </div>
  );
}
