"use client";

/**
 * CategorySection — reveals category cards as they scroll into view.
 * Each card has a unique gradient color when no image is available.
 */
import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP, ScrollTrigger } from "@/lib/gsap-plugins";
import type { Category } from "@/types";

// Warm spice-inspired palette — cycles per category index
const CARD_GRADIENTS = [
  "from-amber-400 to-orange-500",
  "from-red-400 to-rose-500",
  "from-emerald-500 to-teal-600",
  "from-yellow-400 to-amber-500",
  "from-violet-400 to-purple-600",
  "from-lime-400 to-emerald-500",
  "from-orange-400 to-red-500",
  "from-sky-400 to-blue-500",
];

interface CategorySectionProps {
  categories: Category[];
  onSelect: (slug: string) => void;
}

export default function CategorySection({ categories, onSelect }: CategorySectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const cards = gsap.utils.toArray<HTMLElement>(".category-card");

      cards.forEach((card, i) => {
        gsap.from(card, {
          y: 50,
          opacity: 0,
          scale: 0.9,
          duration: 0.65,
          ease: "back.out(1.4)",
          scrollTrigger: {
            trigger: card,
            start: "top 88%",
            toggleActions: "play none none none",
            once: true,
          },
          delay: i * 0.07,
        });
      });
    },
    { scope: sectionRef }
  );

  return (
    <section ref={sectionRef} className="bg-stone-50 py-20 px-4">
      <div className="mx-auto max-w-6xl text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-brand-500">Explorer</p>
        <h2 className="mt-2 font-display text-3xl font-bold text-stone-800 md:text-4xl">
          Nos Catégories
        </h2>
        <p className="mt-3 text-stone-500">
          Trouvez l&apos;épice parfaite parmi notre sélection.
        </p>
      </div>

      <div className="mx-auto mt-10 grid max-w-6xl grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8">
        {categories.map((cat, idx) => {
          const gradient = CARD_GRADIENTS[idx % CARD_GRADIENTS.length];
          return (
            <button
              key={cat.id}
              onClick={() => onSelect(cat.slug)}
              className="category-card group flex flex-col items-center gap-3 rounded-2xl
                         bg-white p-4 shadow-sm ring-1 ring-stone-100
                         transition-all hover:shadow-lg hover:-translate-y-1 hover:ring-brand-200"
              style={{ willChange: "transform" }}
            >
              <div className={`relative h-14 w-14 overflow-hidden rounded-full bg-gradient-to-br ${gradient} shadow-md`}>
                {cat.image_url ? (
                  <Image
                    src={cat.image_url}
                    alt={cat.name}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-2xl text-white/90">
                    🌿
                  </div>
                )}
              </div>
              <span className="text-center text-xs font-semibold text-stone-700 group-hover:text-brand-600 leading-tight">
                {cat.name}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
