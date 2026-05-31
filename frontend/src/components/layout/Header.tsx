"use client";

/**
 * Header — sticky nav with animated cart badge.
 * Badge bounces (scale pulse) via GSAP whenever "cart:item-added" fires.
 * gsap.quickTo used for the badge count number transition (performance).
 */
import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap-plugins";
import { cartCount, useCartStore } from "@/store/cartStore";
import CartDrawer from "../cart/CartDrawer";

export default function Header() {
  const badgeRef = useRef<HTMLSpanElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  const { cart, openCart, isOpen } = useCartStore();
  const count = cartCount(cart);

  // ── Cart badge bounce on item-added event ────────────────────────────────
  useGSAP(
    () => {
      const bounce = () => {
        gsap.fromTo(
          badgeRef.current,
          { scale: 1 },
          {
            scale: 1.6,
            duration: 0.15,
            yoyo: true,
            repeat: 1,
            ease: "power2.out",
          }
        );
      };

      window.addEventListener("cart:item-added", bounce);
      return () => window.removeEventListener("cart:item-added", bounce);
    },
    { scope: headerRef }
  );

  return (
    <>
      <header
        ref={headerRef}
        className="sticky top-0 z-30 border-b border-stone-100 bg-white/90 backdrop-blur-md"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          {/* Logo */}
          <Link href="/" className="font-display text-2xl font-bold text-brand-600">
            🌿 Épices&Store
          </Link>

          {/* Nav */}
          <nav className="hidden gap-6 text-sm font-medium text-stone-600 md:flex">
            <Link href="/" className="hover:text-brand-600">Accueil</Link>
            <Link href="/products" className="hover:text-brand-600">Catalogue</Link>
          </nav>

          {/* Cart button */}
          <button
            data-cart-icon
            onClick={openCart}
            className="relative rounded-xl p-2.5 hover:bg-stone-100"
            aria-label="Ouvrir le panier"
          >
            <span className="text-xl">🛒</span>
            {count > 0 && (
              <span ref={badgeRef} className="cart-badge" style={{ willChange: "transform" }}>
                {count}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* CartDrawer rendered here — controlled by isOpen in store */}
      {isOpen && <CartDrawer />}
    </>
  );
}
