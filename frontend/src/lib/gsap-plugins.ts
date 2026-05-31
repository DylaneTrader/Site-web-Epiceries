/**
 * Register every GSAP plugin used in the app — once, at module load time.
 * Import this file in layout.tsx (client) so it runs before any component.
 */
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Flip } from "gsap/Flip";
import { Draggable } from "gsap/Draggable";

// Client-only guard (Next.js SSR safety)
if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger, Flip, Draggable);
}

export { gsap, useGSAP, ScrollTrigger, Flip, Draggable };
