"use client";

/**
 * CategorySection — reveals category cards as they scroll into view.
 * gsap.utils.clamp() keeps the parallax constrained inside the section.
 */
import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP, ScrollTrigger } from "@/lib/gsap-plugins";
import type { Category } from "@/types";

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
          duration: 0.7,
          ease: "power2.out",
          scrollTrigger: {
            trigger: card,
            start: "top 85%",
            toggleActions: "play none none none",
            once: true,
          },
          delay: i * 0.06,
        });
      });
    },
    { scope: sectionRef }
  );

  return (
    <section ref={sectionRef} className="py-16 px-4">
      <h2 className="mb-8 text-center font-display text-3xl font-bold text-stone-800">
        Nos Catégories
      </h2>
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => onSelect(cat.slug)}
            className="category-card group flex flex-col items-center gap-3 rounded-2xl
                       bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
            style={{ willChange: "transform" }}
          >
            <div className="relative h-16 w-16 overflow-hidden rounded-full bg-brand-50">
              {cat.image_url ? (
                <Image
                  src={cat.image_url}
                  alt={cat.name}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-3xl">
                  🌿
                </div>
              )}
            </div>
            <span className="text-center text-sm font-semibold text-stone-700 group-hover:text-brand-600">
              {cat.name}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
