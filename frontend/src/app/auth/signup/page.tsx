"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Role = "buyer" | "supplier";

export default function SignupPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("buyer");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const supabase = createClient();
    const { error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          app_role: role,
        },
      },
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    setSuccess(true);
    setLoading(false);
  }

  if (success) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <div className="rounded-2xl border border-stone-100 bg-white p-8 shadow-sm">
          <div className="mb-4 text-4xl">📧</div>
          <h2 className="mb-2 font-display text-2xl font-bold text-stone-800">
            Vérifiez votre email
          </h2>
          <p className="text-stone-500">
            Un lien de confirmation a été envoyé à <strong>{email}</strong>.
            Cliquez dessus pour activer votre compte.
          </p>
          <Link
            href="/auth/login"
            className="mt-6 inline-block rounded-xl bg-brand-500 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-600"
          >
            Aller à la connexion
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 py-20">
      <div className="rounded-2xl border border-stone-100 bg-white p-8 shadow-sm">
        <h1 className="mb-2 font-display text-3xl font-bold text-stone-800">
          Créer un compte
        </h1>
        <p className="mb-8 text-sm text-stone-500">
          Rejoignez la communauté Épices &amp; Store.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Rôle */}
          <div>
            <label className="mb-2 block text-sm font-medium text-stone-700">
              Je suis…
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole("buyer")}
                className={`rounded-xl border p-3 text-sm font-medium transition ${
                  role === "buyer"
                    ? "border-brand-400 bg-brand-50 text-brand-700"
                    : "border-stone-200 text-stone-600 hover:border-stone-300"
                }`}
              >
                🛍️ Acheteur
              </button>
              <button
                type="button"
                onClick={() => setRole("supplier")}
                className={`rounded-xl border p-3 text-sm font-medium transition ${
                  role === "supplier"
                    ? "border-brand-400 bg-brand-50 text-brand-700"
                    : "border-stone-200 text-stone-600 hover:border-stone-300"
                }`}
              >
                🏪 Fournisseur
              </button>
            </div>
            {role === "supplier" && (
              <p className="mt-2 text-xs text-stone-400">
                Votre demande sera examinée par notre équipe avant activation.
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
              placeholder="vous@exemple.com"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700">
              Mot de passe
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
              placeholder="8 caractères minimum"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-brand-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:opacity-60"
          >
            {loading ? "Création…" : "Créer mon compte"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-stone-500">
          Déjà un compte ?{" "}
          <Link href="/auth/login" className="font-medium text-brand-600 hover:underline">
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  );
}
