import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
      <p className="font-display text-7xl font-bold text-brand-500">404</p>
      <h1 className="mt-4 text-2xl font-semibold text-stone-800 md:text-3xl">
        Cette page n&apos;existe pas
      </h1>
      <p className="mt-3 max-w-md text-stone-600">
        La page que vous cherchez a peut-être été déplacée ou n&apos;est plus disponible.
      </p>
      <div className="mt-8 flex gap-3">
        <Link
          href="/"
          className="rounded-full bg-brand-500 px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-600"
        >
          Retour à l&apos;accueil
        </Link>
        <Link
          href="/products"
          className="rounded-full border border-stone-300 px-6 py-2.5 text-sm font-bold text-stone-800 transition-colors hover:bg-stone-100"
        >
          Voir le catalogue
        </Link>
      </div>
    </main>
  );
}
