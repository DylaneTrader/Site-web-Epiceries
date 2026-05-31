"use client";

import { useEffect } from "react";
import { useCartStore } from "@/store/cartStore";
import { setAuthToken } from "@/lib/api";
import { createClient } from "@/lib/supabase/client";
import type { Cart } from "@/types";
import Image from "next/image";

export default function CartPage() {
  const { cart, fetchCart, updateItem, removeItem, clearCart, openCart } = useCartStore();
  const items = Object.values(cart.items);

  // Hydrate auth token + cart on mount
  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(({ data: { session } }) => {
      setAuthToken(session?.access_token ?? null);
      fetchCart();
    });
  }, [fetchCart]);

  const total = parseFloat(cart.total).toLocaleString("fr-FR", {
    style: "currency",
    currency: "XOF",
  });

  if (items.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-6 text-stone-400">
        <span className="text-7xl">🛒</span>
        <p className="text-lg font-medium">Votre panier est vide</p>
        <a href="/products" className="rounded-2xl bg-brand-500 px-6 py-2.5 text-sm font-bold text-white hover:bg-brand-600">
          Découvrir nos produits
        </a>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="mb-8 font-display text-3xl font-bold text-stone-800">Mon Panier</h1>

      <ul className="space-y-4">
        {items.map((item) => (
          <li key={item.product_id} className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-stone-100">
              <Image src={item.image_url || "/placeholder-product.jpg"} alt={item.name} fill className="object-cover" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-stone-800">{item.name}</p>
              <p className="text-sm text-stone-400">
                {parseFloat(item.price).toLocaleString("fr-FR", { style: "currency", currency: "XOF" })}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => updateItem(item.product_id, item.quantity - 1)} className="h-8 w-8 rounded-lg border border-stone-200">−</button>
              <span className="w-6 text-center font-medium">{item.quantity}</span>
              <button onClick={() => updateItem(item.product_id, item.quantity + 1)} className="h-8 w-8 rounded-lg border border-stone-200">+</button>
            </div>
            <button onClick={() => removeItem(item.product_id)} className="text-stone-300 hover:text-red-400">🗑</button>
          </li>
        ))}
      </ul>

      <div className="mt-8 flex items-center justify-between rounded-2xl bg-brand-50 px-6 py-5">
        <div>
          <p className="text-sm text-stone-500">Total</p>
          <p className="text-2xl font-bold text-stone-900">{total}</p>
        </div>
        <a href="/checkout" className="rounded-2xl bg-brand-500 px-8 py-3 text-base font-bold text-white hover:bg-brand-600">
          Commander →
        </a>
      </div>

      <button onClick={clearCart} className="mt-4 text-sm text-stone-400 hover:text-red-400 underline">
        Vider le panier
      </button>
    </div>
  );
}
