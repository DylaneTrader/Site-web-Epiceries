"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

export default function LoginPage() {
  const router = useRouter();
  const params = useSearchParams();
  const redirect = params.get("redirect") ?? "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const bgImgRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from(bgImgRef.current, { scale: 1.15, duration: 1.8, ease: "power2.out" }, 0)
        .from(".visual-badge", { y: 20, opacity: 0, duration: 0.7 }, 0.3)
        .from(".visual-headline", { y: 30, opacity: 0, duration: 0.8 }, 0.45)
        .from(".visual-sub", { y: 20, opacity: 0, duration: 0.7 }, 0.6)
        .from(".visual-dot", { scale: 0, opacity: 0, duration: 0.5, stagger: 0.08, ease: "back.out(2)" }, 0.8)
        .from(formRef.current, { x: 40, opacity: 0, duration: 0.8 }, 0.2)
        .from(".form-field", { y: 20, opacity: 0, duration: 0.5, stagger: 0.1 }, 0.5)
        .from(".form-cta", { y: 20, opacity: 0, duration: 0.5 }, 0.9);

      gsap.to(bgImgRef.current, {
        yPercent: -6,
        duration: 14,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
      });
    },
    { scope: rootRef },
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const supabase = createClient();
    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      gsap.fromTo(
        formRef.current,
        { x: -8 },
        { x: 0, duration: 0.4, ease: "elastic.out(1, 0.3)" },
      );
      return;
    }

    router.push(redirect);
    router.refresh();
  }

  return (
    <div
      ref={rootRef}
      className="relative grid min-h-[calc(100vh-4rem)] grid-cols-1 overflow-hidden lg:grid-cols-2"
    >
      {/* LEFT — Visual panel */}
      <div className="relative hidden overflow-hidden lg:block">
        <div
          ref={bgImgRef}
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/spices-market.jpg')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-stone-900/85 via-stone-900/55 to-brand-900/70" />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.08] mix-blend-overlay"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
          }}
        />

        <div className="relative z-10 flex h-full flex-col justify-between p-12 text-white">
          <Link
            href="/"
            className="visual-badge inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-medium backdrop-blur transition hover:bg-white/20"
          >
            <span>🌶</span>
            <span>Épices &amp; Store</span>
          </Link>

          <div className="space-y-5">
            <h2 className="visual-headline font-display text-4xl font-bold leading-tight xl:text-5xl">
              Une pincée de
              <span className="block bg-gradient-to-r from-amber-300 via-brand-300 to-amber-200 bg-clip-text text-transparent">
                tradition africaine
              </span>
              dans chaque commande.
            </h2>
            <p className="visual-sub max-w-md text-base text-stone-200/90">
              Connectez-vous pour découvrir nos producteurs, suivre vos commandes
              et soutenir une filière 100 % naturelle.
            </p>

            <div className="flex gap-2 pt-2">
              <span className="visual-dot h-2 w-8 rounded-full bg-brand-400" />
              <span className="visual-dot h-2 w-2 rounded-full bg-white/40" />
              <span className="visual-dot h-2 w-2 rounded-full bg-white/40" />
            </div>
          </div>

          <p className="visual-badge text-xs text-stone-300/70">
            © {new Date().getFullYear()} Épices &amp; Store — Marketplace
          </p>
        </div>
      </div>

      {/* RIGHT — Form panel */}
      <div
        ref={formRef}
        className="relative flex items-center justify-center bg-gradient-to-br from-stone-50 via-white to-amber-50/40 px-4 py-12 lg:px-12"
      >
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-brand-200/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-amber-200/30 blur-3xl" />

        <div className="relative z-10 w-full max-w-md">
          <div className="form-field mb-8">
            <span className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700">
              ✨ Heureux de vous revoir
            </span>
            <h1 className="mt-3 font-display text-3xl font-bold text-stone-800 sm:text-4xl">
              Connexion
            </h1>
            <p className="mt-2 text-sm text-stone-500">
              Pas encore de compte ?{" "}
              <Link href="/auth/signup" className="font-semibold text-brand-600 hover:text-brand-700 hover:underline">
                Créer un compte
              </Link>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="form-field">
              <label className="mb-1.5 block text-sm font-medium text-stone-700">
                Email
              </label>
              <div className="group relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400 transition group-focus-within:text-brand-500">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l9 6 9-6M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-white/80 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-brand-400 focus:bg-white focus:ring-4 focus:ring-brand-100"
                  placeholder="vous@exemple.com"
                />
              </div>
            </div>

            <div className="form-field">
              <label className="mb-1.5 block text-sm font-medium text-stone-700">
                Mot de passe
              </label>
              <div className="group relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400 transition group-focus-within:text-brand-500">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 11c1.657 0 3-1.343 3-3V6a3 3 0 10-6 0v2c0 1.657 1.343 3 3 3zm-6 2h12v8H6v-8z" />
                  </svg>
                </span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-white/80 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-brand-400 focus:bg-white focus:ring-4 focus:ring-brand-100"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {error && (
              <p className="form-field rounded-lg border border-red-100 bg-red-50 px-4 py-2.5 text-sm text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="form-cta group relative w-full overflow-hidden rounded-xl bg-gradient-to-r from-brand-500 to-brand-600 px-4 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand-500/30 transition hover:shadow-xl hover:shadow-brand-500/40 disabled:opacity-60"
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                {loading ? (
                  <>
                    <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                    </svg>
                    Connexion…
                  </>
                ) : (
                  <>
                    Se connecter
                    <svg className="h-4 w-4 transition group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                  </>
                )}
              </span>
              <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
            </button>
          </form>

          <div className="form-field mt-8 flex items-center gap-3">
            <span className="h-px flex-1 bg-stone-200" />
            <span className="text-xs uppercase tracking-wider text-stone-400">ou</span>
            <span className="h-px flex-1 bg-stone-200" />
          </div>

          <p className="form-field mt-6 text-center text-xs text-stone-400">
            En vous connectant, vous acceptez nos{" "}
            <Link href="/" className="text-stone-500 hover:text-brand-600 hover:underline">
              conditions
            </Link>{" "}
            et notre{" "}
            <Link href="/" className="text-stone-500 hover:text-brand-600 hover:underline">
              politique de confidentialité
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
