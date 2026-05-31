"use client";

/**
 * AddToCartButton — animated client component used on the product detail page.
 * GSAP timeline: button scale punch → success tick flash.
 */
import { useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap-plugins";
import { useCartStore } from "@/store/cartStore";
import type { Product } from "@/types";

export default function AddToCartButton({ product }: { product: Product }) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const [qty, setQty] = useState(1);
  const { addItem, openCart } = useCartStore();

  const { contextSafe } = useGSAP({ scope: btnRef });

  const handleAdd = contextSafe(async () => {
    // Punch animation
    const tl = gsap.timeline();
    tl.to(btnRef.current, { scale: 0.92, duration: 0.1, ease: "power2.in" })
      .to(btnRef.current, { scale: 1, duration: 0.4, ease: "elastic.out(1, 0.4)" });

    await addItem({
      product_id: product.id,
      name: product.name,
      price: product.price,
      image_url: product.image_url,
      quantity: qty,
    });

    openCart();
    window.dispatchEvent(new Event("cart:item-added"));
  });

  return (
    <div className="flex items-center gap-4">
      {/* Quantity */}
      <div className="flex items-center rounded-xl border border-stone-200">
        <button
          onClick={() => setQty((q) => Math.max(1, q - 1))}
          className="px-4 py-2.5 text-stone-600 hover:bg-stone-50"
        >
          −
        </button>
        <span className="w-10 text-center font-semibold">{qty}</span>
        <button
          onClick={() => setQty((q) => q + 1)}
          className="px-4 py-2.5 text-stone-600 hover:bg-stone-50"
        >
          +
        </button>
      </div>

      <button
        ref={btnRef}
        onClick={handleAdd}
        disabled={!product.in_stock}
        style={{ willChange: "transform" }}
        className="flex-1 rounded-2xl bg-brand-500 py-3 text-base font-bold text-white
                   hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Ajouter au panier
      </button>
    </div>
  );
}
