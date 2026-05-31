"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

interface SupplierProfile {
  id: number;
  company_name: string;
  status: string;
  subscription_end: string | null;
  is_active: boolean;
  description: string;
}

interface Product {
  id: string;
  name: string;
  price: string;
  stock: number;
  is_active: boolean;
  image_url: string;
}

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  pending: { label: "En attente d'approbation", color: "bg-yellow-50 text-yellow-700 border-yellow-200" },
  approved: { label: "Approuvé", color: "bg-green-50 text-green-700 border-green-200" },
  rejected: { label: "Rejeté", color: "bg-red-50 text-red-700 border-red-200" },
  suspended: { label: "Suspendu", color: "bg-stone-50 text-stone-600 border-stone-200" },
};

export default function SupplierDashboardPage() {
  const [profile, setProfile] = useState<SupplierProfile | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        window.location.href = "/auth/login";
        return;
      }

      const headers = { Authorization: `Bearer ${session.access_token}` };
      const base = process.env.NEXT_PUBLIC_API_URL;

      const [profileRes, productsRes] = await Promise.all([
        fetch(`${base}/suppliers/me/`, { headers }),
        fetch(`${base}/products/?supplier_me=1`, { headers }),
      ]);

      if (profileRes.status === 404) {
        window.location.href = "/supplier/apply";
        return;
      }

      if (!profileRes.ok) {
        setError("Impossible de charger votre profil.");
        setLoading(false);
        return;
      }

      setProfile(await profileRes.json());
      if (productsRes.ok) {
        const productsData = await productsRes.json();
        setProducts(Array.isArray(productsData) ? productsData : (productsData.results ?? []));
      }
      setLoading(false);
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-200 border-t-brand-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center text-red-600">{error}</div>
    );
  }

  if (!profile) return null;

  const statusInfo = STATUS_LABELS[profile.status] ?? {
    label: profile.status,
    color: "bg-stone-50 text-stone-600 border-stone-200",
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-stone-800">{profile.company_name}</h1>
          <p className="mt-1 text-sm text-stone-500">{profile.description}</p>
        </div>
        <span className={`self-start rounded-full border px-3 py-1 text-xs font-semibold ${statusInfo.color}`}>
          {statusInfo.label}
        </span>
      </div>

      {/* Subscription info */}
      {profile.status === "approved" && (
        <div className="mb-8 rounded-2xl border border-green-100 bg-green-50 p-4">
          <p className="text-sm font-medium text-green-800">
            ✅ Abonnement actif
            {profile.subscription_end && (
              <> jusqu&apos;au {new Date(profile.subscription_end).toLocaleDateString("fr-FR")}</>
            )}
          </p>
        </div>
      )}

      {profile.status === "pending" && (
        <div className="mb-8 rounded-2xl border border-yellow-100 bg-yellow-50 p-4">
          <p className="text-sm text-yellow-800">
            ⏳ Votre demande est en cours d&apos;examen. Vous serez notifié dès validation.
          </p>
        </div>
      )}

      {/* Products section — only if approved */}
      {profile.is_active && (
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-stone-800">Mes produits</h2>
            <Link
              href="/supplier/products/new"
              className="rounded-xl bg-brand-500 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600"
            >
              + Ajouter un produit
            </Link>
          </div>

          {products.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-stone-200 p-12 text-center text-stone-400">
              <div className="mb-2 text-4xl">📦</div>
              <p>Aucun produit pour l&apos;instant.</p>
              <Link
                href="/supplier/products/new"
                className="mt-4 inline-block rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-600"
              >
                Ajouter mon premier produit
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((p) => (
                <div key={p.id} className="rounded-2xl border border-stone-100 bg-white p-4 shadow-sm">
                  {p.image_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.image_url} alt={p.name} className="mb-3 h-32 w-full rounded-xl object-cover" />
                  )}
                  <h3 className="font-semibold text-stone-800">{p.name}</h3>
                  <div className="mt-1 flex items-center justify-between">
                    <span className="text-brand-600 font-bold">{parseFloat(p.price).toLocaleString("fr-FR")} FCFA</span>
                    <span className={`rounded-full px-2 py-0.5 text-xs ${p.is_active ? "bg-green-50 text-green-700" : "bg-stone-100 text-stone-500"}`}>
                      {p.is_active ? "Actif" : "Inactif"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-stone-400">Stock : {p.stock} unités</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
