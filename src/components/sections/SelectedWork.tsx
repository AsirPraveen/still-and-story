"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Album } from "@/content/types";
import Img from "@/components/Img";
import { T, TH } from "@/components/T";

gsap.registerPlugin(ScrollTrigger);

// Editorial slots: column span, aspect ratio, vertical offset, parallax depth.
const SLOTS = [
  { col: "md:col-span-8", ratio: "aspect-[3/2]", offset: "", speed: 6, sizes: "(min-width:768px) 66vw, 100vw" },
  { col: "md:col-span-4", ratio: "aspect-[4/5]", offset: "md:mt-48", speed: -10, sizes: "(min-width:768px) 33vw, 100vw" },
  { col: "md:col-span-5 md:col-start-2", ratio: "aspect-[4/5]", offset: "md:-mt-24", speed: 8, sizes: "(min-width:768px) 42vw, 100vw" },
  { col: "md:col-span-5 md:col-start-8", ratio: "aspect-[3/2]", offset: "md:mt-40", speed: -6, sizes: "(min-width:768px) 42vw, 100vw" },
  { col: "md:col-span-12", ratio: "aspect-[2.39/1]", offset: "md:mt-16", speed: 4, sizes: "100vw" },
];

export default function SelectedWork({ albums }: { albums: Album[] }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px)", () => {
      el.querySelectorAll<HTMLElement>("[data-speed]").forEach((n) => {
        const s = Number(n.dataset.speed);
        gsap.fromTo(n, { yPercent: -s }, { yPercent: s, ease: "none", scrollTrigger: { trigger: n, start: "top bottom", end: "bottom top", scrub: true } });
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} id="work" className="px-4 pb-32 md:px-8 md:pb-48">
      <div className="mx-auto max-w-[1400px]">
        <div className="mb-16 flex items-end justify-between gap-6 md:mb-24" data-reveal>
          <h2 className="rack font-display text-[clamp(44px,7vw,112px)] font-light leading-[0.9]">
            <TH k="work.title" />
          </h2>
          <span className="label hidden md:block"><T k="work.label" vars={{ n: albums.length }} /></span>
        </div>

        <div className="grid grid-cols-1 gap-x-6 gap-y-16 md:grid-cols-12 md:gap-y-0">
          {albums.slice(0, SLOTS.length).map((a, i) => {
            const slot = SLOTS[i];
            return (
              <Link key={a.slug} href={`/work/${a.slug}/`} className={`group block ${slot.col} ${slot.offset}`} data-reveal>
                <div data-speed={slot.speed}>
                  <div className={`relative overflow-hidden bg-ink-2 ${slot.ratio}`}>
                    <div className="develop h-full w-full">
                      <Img
                        photo={a.cover}
                        sizes={slot.sizes}
                        className="h-full w-full object-cover transition-transform duration-[1400ms] ease-expo group-hover:scale-[1.04]"
                      />
                    </div>
                    <span className="label absolute left-3 top-3 !text-paper/80 mix-blend-difference">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <div className="mt-4 flex items-baseline justify-between gap-4 border-t border-line pt-3">
                    <h3 className="font-display text-2xl font-light tracking-tight md:text-3xl">
                      {a.title}
                      <span className="ml-3 align-middle text-sm text-smoke opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                        View story →
                      </span>
                    </h3>
                    <span className="label shrink-0">
                      {a.place} · {a.date}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
