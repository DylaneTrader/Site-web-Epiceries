"use client";

/**
 * HeroBanner — parallax effect with GSAP ScrollTrigger.
 * The background image scrolls at 0.4× speed relative to the viewport (parallax).
 * The headline text fades in on mount using a timeline.
 */
import { useRef } from "react";
import { gsap, useGSAP, ScrollTrigger } from "@/lib/gsap-plugins";

export default function HeroBanner() {
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const sublineRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLButtonElement>(null);

  useGSAP(
    () => {
      // ── Entrance timeline ───────────────────────────────────────────────
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.from(headlineRef.current, { y: 60, opacity: 0, duration: 1 })
        .from(sublineRef.current, { y: 30, opacity: 0, duration: 0.8 }, "-=0.5")
        .from(ctaRef.current, { y: 20, opacity: 0, duration: 0.6, scale: 0.95 }, "-=0.4");

      // ── Parallax background ─────────────────────────────────────────────
      // gsap.utils.mapRange: maps scroll progress [0,1] to y translation [0, -120px]
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: "bottom top",
        scrub: 1.5,
        onUpdate: (self) => {
          const yVal = gsap.utils.mapRange(0, 1, 0, -120)(self.progress);
          gsap.set(bgRef.current, { y: yVal });
        },
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      className="relative h-[85vh] overflow-hidden bg-stone-900"
    >
      {/* Parallax background */}
      <div
        ref={bgRef}
        className="absolute inset-0 scale-110 bg-cover bg-center"
        style={{
          backgroundImage: "url('/hero-spices.jpg')",
          willChange: "transform",
        }}
      />
      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-black/70" />

      {/* Content */}
      <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center text-white">
        <h1
          ref={headlineRef}
          className="font-display text-5xl font-bold leading-tight md:text-7xl"
        >
          L&apos;Art des <span className="text-brand-400">Épices</span>
        </h1>
        <p
          ref={sublineRef}
          className="mt-6 max-w-xl text-lg text-white/80 md:text-xl"
        >
          Des saveurs authentiques, directement des producteurs jusqu&apos;à votre table.
        </p>
        <button
          ref={ctaRef}
          onClick={() =>
            document
              .getElementById("catalog")
              ?.scrollIntoView({ behavior: "smooth" })
          }
          className="mt-10 rounded-full bg-brand-500 px-8 py-3.5 text-base font-bold
                     text-white shadow-lg transition-colors hover:bg-brand-600"
        >
          Découvrir le catalogue
        </button>
      </div>
    </section>
  );
}
