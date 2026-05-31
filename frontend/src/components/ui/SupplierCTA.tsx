"use client";

/**
 * SupplierCTA — split section targeting producers to join the marketplace.
 * Left: image (spices-bottles.jpg) revealed from left.
 * Right: text + benefits + CTA button revealed from right.
 */
import Link from "next/link";
import { useRef } from "react";
import { gsap, useGSAP, ScrollTrigger } from "@/lib/gsap-plugins";

const BENEFITS = [
  "Zéro commission les 3 premiers mois",
  "Gestion simplifiée de vos produits",
  "Paiements sécurisés et rapides",
  "Visibilité auprès de milliers d'acheteurs",
];

export default function SupplierCTA() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 75%",
          once: true,
        },
      });

      tl.from(".cta-image", {
        x: -80,
        opacity: 0,
        duration: 0.95,
        ease: "power3.out",
      })
        .from(
          ".cta-badge",
          { y: -15, opacity: 0, duration: 0.5, ease: "back.out(2)" },
          "-=0.5"
        )
        .from(
          ".cta-heading",
          { y: 30, opacity: 0, duration: 0.7, ease: "power3.out" },
          "-=0.4"
        )
        .from(
          ".cta-desc",
          { y: 20, opacity: 0, duration: 0.5 },
          "-=0.4"
        )
        .from(
          ".cta-benefit",
          {
            x: 20,
            opacity: 0,
            stagger: 0.1,
            duration: 0.45,
            ease: "power2.out",
          },
          "-=0.2"
        )
        .from(
          ".cta-btn",
          { y: 15, opacity: 0, scale: 0.95, duration: 0.4 },
          "-=0.1"
        );

      // Subtle continuous parallax on image
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top bottom",
        end: "bottom top",
        scrub: 1,
        onUpdate: (self) => {
          const y = gsap.utils.mapRange(0, 1, 20, -20)(self.progress);
          gsap.set(".cta-image img", { y });
        },
      });
    },
    { scope: sectionRef }
  );

  return (
    <section ref={sectionRef} className="overflow-hidden bg-white py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid grid-cols-1 items-center gap-12 md:grid-cols-2">
          {/* Image column */}
          <div className="cta-image relative h-80 overflow-hidden rounded-3xl shadow-2xl md:h-[460px]">
            <img
              src={process.env.NEXT_PUBLIC_IMG_BOTTLES || '/spices-bottles.jpg'}
              alt="Épices en bocaux"
              className="h-full w-full object-cover"
              style={{ willChange: "transform" }}
            />
            {/* Colour wash */}
            <div className="absolute inset-0 bg-gradient-to-tr from-brand-900/30 via-transparent to-amber-400/10" />
            {/* Floating badge on image */}
            <div className="absolute bottom-6 left-6 right-6 rounded-2xl bg-white/90 px-5 py-4 backdrop-blur-sm shadow-lg">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-500">
                Rejoignez-nous
              </p>
              <p className="mt-0.5 font-display text-lg font-bold text-stone-800">
                + de 50 producteurs nous font confiance
              </p>
            </div>
          </div>

          {/* Text column */}
          <div className="flex flex-col">
            <span className="cta-badge inline-flex w-fit items-center rounded-full bg-brand-50 px-4 py-1.5 text-sm font-semibold text-brand-700 ring-1 ring-brand-200">
              🧑‍🌾 Pour les producteurs
            </span>

            <h2 className="cta-heading mt-5 font-display text-4xl font-bold leading-tight text-stone-800 md:text-[2.6rem]">
              Développez votre activité avec notre marketplace
            </h2>

            <p className="cta-desc mt-4 text-lg leading-relaxed text-stone-500">
              Rejoignez notre réseau de producteurs et atteignez des milliers de clients
              passionnés par les épices authentiques d&apos;Afrique.
            </p>

            <ul className="mt-7 space-y-3">
              {BENEFITS.map((benefit) => (
                <li key={benefit} className="cta-benefit flex items-start gap-3 text-stone-700">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-600">
                    ✓
                  </span>
                  {benefit}
                </li>
              ))}
            </ul>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                href="/auth/signup?role=supplier"
                className="cta-btn inline-block rounded-full bg-brand-500 px-9 py-4 text-base font-bold
                           text-white shadow-xl shadow-brand-900/20 transition-all
                           hover:bg-brand-400 hover:shadow-brand-500/30 hover:scale-105 active:scale-95"
              >
                Devenir fournisseur
              </Link>
              <Link
                href="/products"
                className="cta-btn text-sm font-semibold text-stone-500 underline-offset-4 hover:text-brand-600 hover:underline"
              >
                Voir le catalogue →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
