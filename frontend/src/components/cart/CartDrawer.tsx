"use client";

/**
 * CartDrawer — slides in from the right.
 * GSAP timeline: drawer slides in → items stagger up → badge bounces.
 * Listens to "cart:item-added" event to trigger badge bounce.
 */
import { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap, useGSAP } from "@/lib/gsap-plugins";
import { cartCount, useCartStore } from "@/store/cartStore";

export default function CartDrawer() {
  const drawerRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  const { cart, isOpen, closeCart, updateItem, removeItem } = useCartStore();
  const items = Object.values(cart.items);
  const count = cartCount(cart);

  // ── Open / Close animation ────────────────────────────────────────────────
  const { contextSafe } = useGSAP({ scope: drawerRef });

  const openDrawer = contextSafe(() => {
    const tl = gsap.timeline();
    tl.to(overlayRef.current, { opacity: 1, duration: 0.25, pointerEvents: "auto" })
      .to(drawerRef.current, { x: 0, duration: 0.4, ease: "power3.out" }, "<0.1")
      .from(".cart-item-row", {
        x: 30,
        opacity: 0,
        stagger: 0.06,
        duration: 0.4,
        ease: "power2.out",
      }, "-=0.2");
  });

  const closeDrawer = contextSafe(() => {
    const tl = gsap.timeline({ onComplete: closeCart });
    tl.to(drawerRef.current, { x: "100%", duration: 0.35, ease: "power3.in" })
      .to(overlayRef.current, { opacity: 0, duration: 0.2, pointerEvents: "none" }, "<0.1");
  });

  useEffect(() => {
    if (isOpen) openDrawer();
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  // Initial state
  useGSAP(() => {
    gsap.set(drawerRef.current, { x: "100%" });
    gsap.set(overlayRef.current, { opacity: 0, pointerEvents: "none" });
  });

  const total = parseFloat(cart.total).toLocaleString("fr-FR", {
    style: "currency",
    currency: "XOF",
  });

  return (
    <>
      {/* Overlay */}
      <div
        ref={overlayRef}
        onClick={closeDrawer}
        className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
      />

      {/* Drawer */}
      <div
        ref={drawerRef}
        className="fixed right-0 top-0 z-50 flex h-full w-full max-w-sm flex-col
                   bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4">
          <h2 className="font-display text-xl font-bold">
            Mon Panier
            {count > 0 && (
              <span className="ml-2 rounded-full bg-brand-100 px-2 py-0.5 text-sm text-brand-600">
                {count}
              </span>
            )}
          </h2>
          <button
            onClick={closeDrawer}
            className="rounded-xl p-2 text-stone-500 hover:bg-stone-100"
          >
            ✕
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-stone-400">
              <span className="text-5xl">🛒</span>
              <p className="text-sm">Votre panier est vide</p>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => (
                <li key={item.product_id} className="cart-item-row flex items-center gap-3">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-stone-100">
                    <Image
                      src={item.image_url || "/placeholder-product.jpg"}
                      alt={item.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-semibold text-stone-800">{item.name}</p>
                    <p className="text-xs text-stone-500">
                      {parseFloat(item.price).toLocaleString("fr-FR", {
                        style: "currency",
                        currency: "XOF",
                      })}
                    </p>
                  </div>
                  {/* Quantity controls */}
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => updateItem(item.product_id, item.quantity - 1)}
                      className="h-7 w-7 rounded-lg border border-stone-200 text-stone-600 hover:bg-stone-50"
                    >
                      −
                    </button>
                    <span className="w-5 text-center text-sm font-medium">{item.quantity}</span>
                    <button
                      onClick={() => updateItem(item.product_id, item.quantity + 1)}
                      className="h-7 w-7 rounded-lg border border-stone-200 text-stone-600 hover:bg-stone-50"
                    >
                      +
                    </button>
                  </div>
                  <button
                    onClick={() => removeItem(item.product_id)}
                    className="ml-1 text-stone-300 hover:text-red-400"
                    aria-label="Supprimer"
                  >
                    🗑
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-stone-100 px-5 py-5">
            <div className="mb-4 flex justify-between text-base font-bold text-stone-800">
              <span>Total</span>
              <span>{total}</span>
            </div>
            <a
              href="/checkout"
              className="block w-full rounded-2xl bg-brand-500 py-3.5 text-center
                         text-base font-bold text-white hover:bg-brand-600"
            >
              Commander →
            </a>
          </div>
        )}
      </div>
    </>
  );
}
