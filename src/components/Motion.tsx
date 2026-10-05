"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Signature 6: the accent follows the light where the visitor is.
const LIGHT = [
  { from: 5, to: 9, accent: "#9fb7c6", name: "Morning blue" },
  { from: 9, to: 16, accent: "#d9b98a", name: "Daylight" },
  { from: 16, to: 19, accent: "#e0904a", name: "Golden hour" },
  { from: 19, to: 21, accent: "#c27a6a", name: "Dusk" },
] as const;
const NIGHT = { accent: "#a79bd0", name: "Night" };

export function currentLight(hour = new Date().getHours()) {
  return LIGHT.find((l) => hour >= l.from && hour < l.to) ?? NIGHT;
}

export default function Motion({ accent }: { accent?: string }) {
  const pathname = usePathname();

  // Smooth scroll, driven by GSAP's ticker so ScrollTrigger stays in sync.
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.documentElement.style.setProperty("--accent", accent || currentLight().accent);
    if (reduce) return;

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

  // Reveal anything marked data-reveal once it enters the viewport.
  useEffect(() => {
    window.scrollTo(0, 0);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.08 },
    );
    const scan = () => document.querySelectorAll("[data-reveal]:not(.is-in)").forEach((n) => io.observe(n));
    scan();
    // Client sections (filters, carousels) mount new nodes later; watch for them too.
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    const t = setTimeout(() => ScrollTrigger.refresh(), 300);
    return () => {
      io.disconnect();
      mo.disconnect();
      clearTimeout(t);
    };
  }, [pathname]);

  return <div className="grain" aria-hidden />;
}
