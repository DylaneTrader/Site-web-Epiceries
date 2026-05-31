"use client";

/**
 * ProductCard — animates on mount (fade-up) and on hover (scale lift).
 * Uses useGSAP + scope for clean cleanup.
 * GSAP performance: only animates transform + opacity (compositor only).
 */
import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap-plugins";
import { useCartStore } from "@/store/cartStore";
import type { Product } from "@/types";
import { Flip } from "gsap/Flip";

interface ProductCardProps {
  product: Product;
  index?: number; // stagger offset
}

export default function ProductCard({ product, index = 0 }: ProductCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const { addItem, openCart } = useCartStore();

  // ── Mount animation (fade-up with stagger) ───────────────────────────────
  useGSAP(
    () => {
      gsap.from(cardRef.current, {
        y: 40,
        opacity: 0,
        duration: 0.6,
        delay: index * 0.05,          // stagger via index prop
        ease: "power2.out",
        clearProps: "all",            // release inline styles post-animation
      });
    },
    { scope: cardRef }
  );

  // ── Hover handlers (contextSafe keeps them cleanup-safe) ─────────────────
  const { contextSafe } = useGSAP({ scope: cardRef });

  const onMouseEnter = contextSafe(() => {
    gsap.to(cardRef.current, {
      y: -6,
      scale: 1.02,
      boxShadow: "0 20px 40px rgba(0,0,0,0.12)",
      duration: 0.3,
      ease: "power2.out",
    });
  });

  const onMouseLeave = contextSafe(() => {
    gsap.to(cardRef.current, {
      y: 0,
      scale: 1,
      boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
      duration: 0.3,
      ease: "power2.inOut",
    });
  });

  // ── Add-to-cart: GSAP Flip "fly to cart" animation ───────────────────────
  const handleAddToCart = contextSafe(async () => {
    const imgEl = imageRef.current;
    if (!imgEl) return;

    // 1. Capture initial state before DOM change (Flip plugin)
    const state = Flip.getState(imgEl);

    // 2. Clone the image and teleport it to the cart icon position
    const clone = imgEl.cloneNode(true) as HTMLImageElement;
    clone.style.position = "fixed";
    clone.style.zIndex = "9999";
    clone.style.pointerEvents = "none";
    clone.style.borderRadius = "50%";
    clone.style.width = "60px";
    clone.style.height = "60px";
    clone.style.objectFit = "cover";
    document.body.appendChild(clone);

    // Position clone at card image location
    const rect = imgEl.getBoundingClientRect();
    gsap.set(clone, { x: rect.left, y: rect.top, width: rect.width, height: rect.height });

    // Find cart icon (data attribute set on the cart button in Header)
    const cartIcon = document.querySelector("[data-cart-icon]");
    const cartRect = cartIcon?.getBoundingClientRect();

    // Fly clone to cart
    gsap.to(clone, {
      x: cartRect ? cartRect.left + cartRect.width / 2 - 30 : window.innerWidth - 60,
      y: cartRect ? cartRect.top : 20,
      width: 60,
      height: 60,
      opacity: 0,
      duration: 0.7,
      ease: "power3.in",
      onComplete: () => {
        clone.remove();
        // Badge bounce — dispatched via custom event
        window.dispatchEvent(new Event("cart:item-added"));
      },
    });

    // 3. Persist the add
    await addItem({
      product_id: product.id,
      name: product.name,
      price: product.price,
      image_url: product.image_url,
    });

    openCart();
  });

  const priceNum = parseFloat(product.price);

  return (
    <div
      ref={cardRef}
      className="product-card cursor-pointer"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      {/* Product image */}
      <div className="relative aspect-square overflow-hidden bg-stone-100">
        <img
          ref={imageRef}
          src={product.image_url || "/placeholder-product.svg"}
          alt={product.name}
          className="h-full w-full object-cover transition-none"
          data-product-image={product.id}
        />
        {!product.in_stock && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40">
            <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-stone-700">
              Rupture de stock
            </span>
          </div>
        )}
        {product.is_featured && (
          <span className="absolute left-2 top-2 rounded-full bg-brand-500 px-2 py-0.5 text-[11px] font-bold text-white">
            ⭐ Vedette
          </span>
        )}
      </div>

      {/* Info */}
      <div className="p-4">
        <p className="text-xs font-medium uppercase tracking-wider text-brand-500">
          {product.category_name}
        </p>
        <h3 className="mt-1 font-display text-base font-semibold leading-tight text-stone-800 line-clamp-2">
          {product.name}
        </h3>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-lg font-bold text-stone-900">
            {priceNum.toLocaleString("fr-FR", { style: "currency", currency: "XOF" })}
            <span className="ml-1 text-xs font-normal text-stone-400">/{product.unit}</span>
          </span>
          <button
            onClick={handleAddToCart}
            disabled={!product.in_stock}
            className="rounded-xl bg-brand-500 px-3 py-1.5 text-sm font-semibold text-white
                       transition-colors hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-40"
          >
            + Panier
          </button>
        </div>
      </div>
    </div>
  );
}
