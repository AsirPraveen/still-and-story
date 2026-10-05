"use client";

import { useEffect, useState } from "react";
import type { Testimonial } from "@/content/types";
import Img from "@/components/Img";
import PlayPause from "@/components/PlayPause";
import { useAutoplay } from "@/lib/useReducedMotion";

export default function Testimonials({ items }: { items: Testimonial[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false); // hover / focus
  const [playing, toggle] = useAutoplay(); // explicit pause button

  useEffect(() => {
    if (paused || !playing) return;
    const t = setInterval(() => setI((n) => (n + 1) % items.length), 7000);
    return () => clearInterval(t);
  }, [paused, playing, items.length]);

  return (
    <section
      className="px-4 py-32 md:px-8 md:py-48"
      aria-roledescription="carousel"
      aria-label="Kind words"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="mx-auto grid max-w-[1400px] items-center gap-12 md:grid-cols-12 md:gap-6">
        <div className="relative aspect-[4/5] overflow-hidden md:col-span-4">
          {items.map((t, n) => (
            <div key={t.name} className="absolute inset-0 transition-opacity duration-1000 ease-in-out" style={{ opacity: n === i ? 1 : 0 }} aria-hidden={n !== i}>
              <Img photo={t.photo} sizes="(min-width:768px) 33vw, 100vw" className="h-full w-full object-cover" />
            </div>
          ))}
        </div>

        <div className="md:col-span-7 md:col-start-6">
          <span className="label">07 — Kind words</span>
          <div className="relative mt-8 grid">
            {items.map((t, n) => (
              <figure
                key={t.name}
                className="col-start-1 row-start-1 transition-[opacity,filter] duration-1000 ease-expo"
                style={{ opacity: n === i ? 1 : 0, filter: n === i ? "blur(0)" : "blur(8px)" }}
                aria-hidden={n !== i}
              >
                <blockquote className="font-display text-[clamp(26px,3.4vw,52px)] font-light leading-[1.15] tracking-[-0.01em]">
                  <span className="text-accent">“</span>
                  {t.quote}
                  <span className="text-accent">”</span>
                </blockquote>
                <figcaption className="mt-8 flex items-center gap-4">
                  <span className="h-px w-10 bg-accent" />
                  <span className="text-paper">{t.name}</span>
                  <span className="label">{t.context}</span>
                </figcaption>
              </figure>
            ))}
          </div>
          <div className="mt-12 flex items-center gap-4">
          <PlayPause playing={playing} onToggle={toggle} label="testimonials" />
          <div className="flex gap-2" role="tablist" aria-label="Choose testimonial">
            {items.map((t, n) => (
              <button
                key={t.name}
                type="button"
                role="tab"
                aria-selected={n === i}
                aria-label={t.name}
                onClick={() => setI(n)}
                className="group flex h-8 items-center"
              >
                <span className={`block h-px transition-all duration-500 ${n === i ? "w-14 bg-paper" : "w-7 bg-paper/30 group-hover:bg-paper/60"}`} />
              </button>
            ))}
          </div>
          </div>
        </div>
      </div>
    </section>
  );
}
