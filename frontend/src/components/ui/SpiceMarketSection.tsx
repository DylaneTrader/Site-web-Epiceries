"use client";

/**
 * SpiceMarketSection — parallax image band with animated stat counters.
 * Background: spices-market.jpg (Spices - sq 5.jpg)
 * Stats animate from 0 to target value when scrolled into view.
 */
import { useRef } from "react";
import { gsap, useGSAP, ScrollTrigger } from "@/lib/gsap-plugins";

const STATS = [
  { label: "Produits", value: 500, suffix: "+", icon: "🌶" },
  { label: "Producteurs", value: 50, suffix: "+", icon: "👨‍🌾" },
  { label: "Naturel", value: 100, suffix: "%", icon: "🌿" },
  { label: "Livraisons / mois", value: 1200, suffix: "+", icon: "📦" },
];

export default function SpiceMarketSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      // ── Parallax background ─────────────────────────────────────────────
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top bottom",
        end: "bottom top",
        scrub: 1,
        onUpdate: (self) => {
          const y = gsap.utils.mapRange(0, 1, 0, -80)(self.progress);
          gsap.set(bgRef.current, { y });
        },
      });

      // ── Content fade-in ─────────────────────────────────────────────────
      gsap.from(".market-headline", {
        y: 40,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 75%",
          once: true,
        },
      });

      // ── Stat counters ───────────────────────────────────────────────────
      STATS.forEach((stat, i) => {
        const el = sectionRef.current?.querySelector<HTMLElement>(`[data-stat="${i}"]`);
        if (!el) return;

        const counter = { val: 0 };
        gsap.to(counter, {
          val: stat.value,
          duration: 2.2,
          ease: "power2.out",
          snap: { val: 1 },
          delay: i * 0.15,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 70%",
            once: true,
          },
          onUpdate: () => {
            el.textContent = `${Math.round(counter.val)}${stat.suffix}`;
          },
        });

        // Stagger reveal stat cards
        const card = sectionRef.current?.querySelector<HTMLElement>(`[data-stat-card="${i}"]`);
        if (card) {
          gsap.from(card, {
            y: 30,
            opacity: 0,
            duration: 0.7,
            ease: "back.out(1.5)",
            delay: 0.3 + i * 0.12,
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 70%",
              once: true,
            },
          });
        }
      });
    },
    { scope: sectionRef }
  );

  return (
    <section ref={sectionRef} className="relative overflow-hidden py-28">
      {/* Parallax background */}
      <div
        ref={bgRef}
        className="absolute inset-0 scale-110 bg-cover bg-center"
        style={{
          backgroundImage: `url('${process.env.NEXT_PUBLIC_IMG_MARKET || '/spices-market.jpg'}')`,
          willChange: "transform",
        }}
      />
      {/* Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/55 to-black/80" />

      {/* Content */}
      <div className="relative z-10 mx-auto max-w-5xl px-6 text-center text-white">
        <div className="market-headline">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-amber-300">
            Notre engagement
          </p>
          <h2 className="font-display text-4xl font-bold leading-tight md:text-5xl">
            L&apos;excellence des{" "}
            <span className="bg-gradient-to-r from-amber-300 to-orange-400 bg-clip-text text-transparent">
              épices africaines
            </span>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-white/70">
            Sélectionnées directement auprès des producteurs, livrées fraîches
            pour préserver toute leur puissance aromatique.
          </p>
        </div>

        {/* Stats grid */}
        <div className="mt-16 grid grid-cols-2 gap-6 md:grid-cols-4">
          {STATS.map((stat, i) => (
            <div
              key={stat.label}
              data-stat-card={i}
              className="flex flex-col items-center rounded-2xl border border-white/10
                         bg-white/10 px-4 py-6 backdrop-blur-md"
            >
              <span className="text-3xl">{stat.icon}</span>
              <span
                data-stat={i}
                className="mt-3 font-display text-4xl font-bold text-amber-300 tabular-nums"
              >
                0{stat.suffix}
              </span>
              <span className="mt-1.5 text-sm font-medium text-white/60 uppercase tracking-wide">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
