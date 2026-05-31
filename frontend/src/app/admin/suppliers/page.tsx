"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

interface SupplierProfile {
  id: number;
  user_id: string;
  company_name: string;
  description: string;
  logo_url: string;
  status: string;
  subscription_end: string | null;
  rejection_reason: string;
  created_at: string;
}

const STATUS_OPTIONS = [
  { value: "", label: "Tous" },
  { value: "pending", label: "En attente" },
  { value: "approved", label: "Approuvés" },
  { value: "rejected", label: "Rejetés" },
  { value: "suspended", label: "Suspendus" },
];

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-50 text-yellow-700 border-yellow-200",
  approved: "bg-green-50 text-green-700 border-green-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
  suspended: "bg-stone-100 text-stone-600 border-stone-200",
};

export default function AdminSuppliersPage() {
  const [suppliers, setSuppliers] = useState<SupplierProfile[]>([]);
  const [filter, setFilter] = useState("pending");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [rejectId, setRejectId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  async function getHeaders() {
    const supabase = createClient();
    const { data: { session } } = await supabase.auth.getSession();
    return { Authorization: `Bearer ${session?.access_token ?? ""}` };
  }

  async function loadSuppliers() {
    setLoading(true);
    const headers = await getHeaders();
    const url = `${process.env.NEXT_PUBLIC_API_URL}/suppliers/admin/${filter ? `?status=${filter}` : ""}`;
    const res = await fetch(url, { headers });
    if (!res.ok) {
      setError("Accès refusé ou erreur serveur.");
      setLoading(false);
      return;
    }
    setSuppliers(await res.json());
    setLoading(false);
  }

  useEffect(() => { loadSuppliers(); }, [filter]); // eslint-disable-line react-hooks/exhaustive-deps

  async function action(id: number, endpoint: string, body?: object) {
    setActionLoading(id);
    const headers = { ...(await getHeaders()), "Content-Type": "application/json" };
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/suppliers/admin/${id}/${endpoint}/`, {
      method: "POST",
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
    setActionLoading(null);
    loadSuppliers();
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="mb-2 font-display text-3xl font-bold text-stone-800">
        Administration — Fournisseurs
      </h1>
      <p className="mb-8 text-sm text-stone-500">
        Gérez les demandes d&apos;adhésion et les comptes fournisseurs.
      </p>

      {/* Filter tabs */}
      <div className="mb-6 flex gap-2 overflow-x-auto">
        {STATUS_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => setFilter(opt.value)}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium whitespace-nowrap transition ${
              filter === opt.value
                ? "border-brand-400 bg-brand-50 text-brand-700"
                : "border-stone-200 text-stone-600 hover:border-stone-300"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="mb-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>
      )}

      {loading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-200 border-t-brand-500" />
        </div>
      ) : suppliers.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-stone-200 p-12 text-center text-stone-400">
          Aucun fournisseur dans cette catégorie.
        </div>
      ) : (
        <div className="space-y-4">
          {suppliers.map((s) => (
            <div key={s.id} className="rounded-2xl border border-stone-100 bg-white p-6 shadow-sm">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    {s.logo_url && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={s.logo_url} alt="" className="h-10 w-10 rounded-xl object-cover" />
                    )}
                    <div>
                      <h3 className="font-semibold text-stone-800">{s.company_name}</h3>
                      <p className="text-xs text-stone-400">
                        Demande : {new Date(s.created_at).toLocaleDateString("fr-FR")}
                        {s.subscription_end && (
                          <> · Abonnement jusqu&apos;au {new Date(s.subscription_end).toLocaleDateString("fr-FR")}</>
                        )}
                      </p>
                    </div>
                    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_COLORS[s.status] ?? ""}`}>
                      {s.status}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-stone-600 line-clamp-2">{s.description}</p>
                  {s.rejection_reason && (
                    <p className="mt-1 text-xs text-red-500">Motif de rejet : {s.rejection_reason}</p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {s.status !== "approved" && (
                    <button
                      disabled={actionLoading === s.id}
                      onClick={() => action(s.id, "approve")}
                      className="rounded-xl bg-green-500 px-4 py-2 text-sm font-semibold text-white hover:bg-green-600 disabled:opacity-60"
                    >
                      ✓ Approuver
                    </button>
                  )}

                  {s.status !== "rejected" && (
                    <button
                      disabled={actionLoading === s.id}
                      onClick={() => {
                        setRejectId(s.id);
                        setRejectReason("");
                      }}
                      className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60"
                    >
                      ✕ Rejeter
                    </button>
                  )}

                  {s.status === "approved" && (
                    <button
                      disabled={actionLoading === s.id}
                      onClick={() => action(s.id, "suspend")}
                      className="rounded-xl border border-stone-200 px-4 py-2 text-sm font-semibold text-stone-600 hover:bg-stone-100 disabled:opacity-60"
                    >
                      ⏸ Suspendre
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reject modal */}
      {rejectId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="mb-4 font-semibold text-stone-800">Motif du rejet</h2>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              rows={3}
              className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm outline-none focus:border-brand-400"
              placeholder="Expliquez le motif du rejet (optionnel)…"
            />
            <div className="mt-4 flex gap-3">
              <button
                onClick={() => {
                  action(rejectId, "reject", { reason: rejectReason });
                  setRejectId(null);
                }}
                className="flex-1 rounded-xl bg-red-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-600"
              >
                Confirmer le rejet
              </button>
              <button
                onClick={() => setRejectId(null)}
                className="flex-1 rounded-xl border border-stone-200 px-4 py-2.5 text-sm font-medium text-stone-600 hover:bg-stone-50"
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
