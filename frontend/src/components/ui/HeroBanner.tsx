"use client";

/**
 * HeroBanner — parallax effect with GSAP ScrollTrigger.
 * The background image scrolls at 0.4× speed relative to the viewport (parallax).
 * The headline text fades in on mount using a timeline.
 */
import { useRef } from "react";
import { useRouter } from "next/navigation";
import { gsap, useGSAP, ScrollTrigger } from "@/lib/gsap-plugins";

export default function HeroBanner() {
  const router = useRouter();
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const sublineRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLButtonElement>(null);
  const badgeRef = useRef<HTMLSpanElement>(null);
  const scrollIndicatorRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      // ── Entrance timeline ───────────────────────────────────────────────
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.from(badgeRef.current, { y: -20, opacity: 0, duration: 0.6 })
        .from(headlineRef.current, { y: 60, opacity: 0, duration: 1 }, "-=0.2")
        .from(sublineRef.current, { y: 30, opacity: 0, duration: 0.8 }, "-=0.5")
        .from(ctaRef.current, { y: 20, opacity: 0, duration: 0.6, scale: 0.95 }, "-=0.4")
        .from(scrollIndicatorRef.current, { opacity: 0, duration: 0.5 }, "-=0.2");

      // ── Scroll indicator bob animation ──────────────────────────────────
      gsap.to(scrollIndicatorRef.current, {
        y: 10,
        duration: 1.2,
        ease: "power1.inOut",
        yoyo: true,
        repeat: -1,
      });

      // ── Parallax background ─────────────────────────────────────────────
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

      // ── Fade out scroll indicator on scroll ─────────────────────────────
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: "20% top",
        scrub: true,
        onUpdate: (self) => {
          gsap.set(scrollIndicatorRef.current, { opacity: 1 - self.progress * 3 });
        },
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      className="relative h-[90vh] overflow-hidden bg-stone-900"
    >
      {/* Parallax background */}
      <div
        ref={bgRef}
        className="absolute inset-0 scale-110 bg-cover bg-center"
        style={{
          backgroundImage: `url('${process.env.NEXT_PUBLIC_IMG_HERO || '/hero-spices.jpg'}')`,
          willChange: "transform",
        }}
      />
      {/* Gradient overlay — stronger at top and bottom for legibility */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/25 to-black/80" />

      {/* Grain texture overlay for warmth */}
      <div
        className="absolute inset-0 opacity-20 mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E\")",
          backgroundRepeat: "repeat",
          backgroundSize: "128px",
        }}
      />

      {/* Content */}
      <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center text-white">
        {/* Badge */}
        <span
          ref={badgeRef}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20
                     bg-white/10 px-4 py-1.5 text-sm font-semibold text-white/90 backdrop-blur-sm"
        >
          🌶 Marketplace Africain d&apos;Épices
        </span>

        <h1
          ref={headlineRef}
          className="font-display text-5xl font-bold leading-tight md:text-7xl"
        >
          L&apos;Art des{" "}
          <span className="bg-gradient-to-r from-brand-300 to-amber-300 bg-clip-text text-transparent">
            Épices
          </span>
        </h1>
        <p
          ref={sublineRef}
          className="mt-6 max-w-xl text-lg text-white/75 md:text-xl"
        >
          Des saveurs authentiques, directement des producteurs jusqu&apos;à votre table.
        </p>
        <button
          ref={ctaRef}
          onClick={() => router.push("/products")}
          className="mt-10 rounded-full bg-brand-500 px-10 py-4 text-base font-bold
                     text-white shadow-2xl shadow-brand-900/40 transition-all
                     hover:bg-brand-400 hover:shadow-brand-500/40 hover:scale-105 active:scale-95"
        >
          Découvrir le catalogue
        </button>
      </div>

      {/* Scroll indicator */}
      <div
        ref={scrollIndicatorRef}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-white/50"
        style={{ willChange: "transform" }}
      >
        <span className="text-xs uppercase tracking-widest">Défiler</span>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 5v14M5 12l7 7 7-7" />
        </svg>
      </div>
    </section>
  );
}
