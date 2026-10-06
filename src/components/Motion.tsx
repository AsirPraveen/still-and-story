"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { applyAccent, useReveal } from "@/kit";

gsap.registerPlugin(ScrollTrigger);

// Site-wide motion: golden-hour accent, smooth scroll (desktop), scroll reveals and film grain.
export default function Motion({ accent }: { accent?: string }) {
  const pathname = usePathname();

  // Smooth scroll, driven by GSAP's ticker so ScrollTrigger stays in sync.
  useEffect(() => {
    applyAccent(accent);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Phones already scroll smoothly; skipping Lenis there saves per-frame work on slow CPUs.
    const touch = window.matchMedia("(hover: none), (pointer: coarse)").matches;
    if (reduce || touch) return;

    const lenis = new Lenis({ lerp: 0.09, anchors: { offset: 0 } });
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;

    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, [accent]);

  // On client-side navigation start at the top and re-measure scroll triggers.
  // Not on first load: GSAP measures on its own, and a hash link (/#enquire) must keep its position.
  const firstRoute = useRef(true);
  useEffect(() => {
    if (firstRoute.current) {
      firstRoute.current = false;
      return;
    }
    window.scrollTo(0, 0);
    const t = setTimeout(() => ScrollTrigger.refresh(), 300);
    return () => clearTimeout(t);
  }, [pathname]);

  useReveal(pathname);

  return <div className="grain" aria-hidden />;
}
