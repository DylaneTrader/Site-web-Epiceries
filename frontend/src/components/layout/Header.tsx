"use client";

/**
 * Header — sticky nav with animated cart badge + auth button.
 * Badge bounces (scale pulse) via GSAP whenever "cart:item-added" fires.
 */
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { gsap, useGSAP } from "@/lib/gsap-plugins";
import { cartCount, useCartStore } from "@/store/cartStore";
import CartDrawer from "../cart/CartDrawer";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";

export default function Header() {
  const badgeRef = useRef<HTMLSpanElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const router = useRouter();

  const { cart, openCart, isOpen } = useCartStore();
  const count = cartCount(cart);

  const [user, setUser] = useState<User | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    setMenuOpen(false);
    router.push("/");
    router.refresh();
  }

  const appRole = user?.user_metadata?.app_role as string | undefined;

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
            {appRole === "supplier" && (
              <Link href="/supplier/dashboard" className="hover:text-brand-600">Mon espace</Link>
            )}
            {appRole === "admin" && (
              <Link href="/admin/suppliers" className="hover:text-brand-600 font-semibold text-brand-700">Admin</Link>
            )}
          </nav>

          <div className="flex items-center gap-2">
            {/* Auth button */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setMenuOpen(!menuOpen)}
                  className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100"
                >
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-brand-100 text-brand-700 text-xs font-bold uppercase">
                    {user.email?.[0] ?? "U"}
                  </span>
                  <span className="hidden max-w-[120px] truncate md:block">{user.email}</span>
                  <span className="text-stone-400">▾</span>
                </button>

                {menuOpen && (
                  <div className="absolute right-0 top-full mt-1 w-48 rounded-xl border border-stone-100 bg-white py-1 shadow-lg">
                    {appRole === "supplier" && (
                      <Link
                        href="/supplier/dashboard"
                        onClick={() => setMenuOpen(false)}
                        className="block px-4 py-2 text-sm text-stone-700 hover:bg-stone-50"
                      >
                        🏪 Mon espace fournisseur
                      </Link>
                    )}
                    {appRole === "buyer" && (
                      <Link
                        href="/supplier/apply"
                        onClick={() => setMenuOpen(false)}
                        className="block px-4 py-2 text-sm text-stone-700 hover:bg-stone-50"
                      >
                        📋 Devenir fournisseur
                      </Link>
                    )}
                    {appRole === "admin" && (
                      <Link
                        href="/admin/suppliers"
                        onClick={() => setMenuOpen(false)}
                        className="block px-4 py-2 text-sm text-stone-700 hover:bg-stone-50"
                      >
                        ⚙️ Administration
                      </Link>
                    )}
                    <hr className="my-1 border-stone-100" />
                    <button
                      onClick={handleLogout}
                      className="block w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                    >
                      Déconnexion
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/auth/login"
                className="rounded-xl border border-brand-200 px-4 py-2 text-sm font-medium text-brand-600 transition hover:bg-brand-50"
              >
                Connexion
              </Link>
            )}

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
        </div>
      </header>

      {/* CartDrawer rendered here — controlled by isOpen in store */}
      {isOpen && <CartDrawer />}
    </>
  );
}
