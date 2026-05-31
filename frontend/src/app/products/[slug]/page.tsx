/**
 * /products/[slug] — Static product detail page.
 * Uses generateStaticParams for top-100 products; others are ISR.
 */
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import AddToCartButton from "@/components/products/AddToCartButton";
import type { PaginatedResponse, Product } from "@/types";

interface Props {
  params: Promise<{ slug: string }>;
}

async function getProduct(slug: string): Promise<Product | null> {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/products/${slug}/`,
    { next: { revalidate: 300 } }
  );
  if (!res.ok) return null;
  return res.json();
}

export async function generateStaticParams() {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/products/?page_size=100`,
    { next: { revalidate: 3600 } }
  );
  if (!res.ok) return [];
  const data: PaginatedResponse<Product> = await res.json();
  return data.results.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return {};
  return {
    title: `${product.name} — Épices & Store`,
    description: product.description,
    openGraph: { images: [product.image_url] },
  };
}

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const price = parseFloat(product.price).toLocaleString("fr-FR", {
    style: "currency",
    currency: "XOF",
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-16">
      <div className="grid gap-12 md:grid-cols-2">
        {/* Image */}
        <div className="relative aspect-square overflow-hidden rounded-3xl bg-stone-100">
          <Image
            src={product.image_url || "/placeholder-product.jpg"}
            alt={product.name}
            fill
            priority
            className="object-cover"
          />
        </div>

        {/* Info */}
        <div className="flex flex-col justify-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-500">
            {product.category?.name}
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold text-stone-800">
            {product.name}
          </h1>
          <p className="mt-4 leading-relaxed text-stone-500">{product.description}</p>

          <div className="mt-8 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-stone-900">{price}</span>
            <span className="text-stone-400">/ {product.unit}</span>
          </div>

          <div className="mt-6">
            <AddToCartButton product={product} />
          </div>

          {!product.in_stock && (
            <p className="mt-3 text-sm font-medium text-red-500">
              ⚠ Rupture de stock — revenez bientôt.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
