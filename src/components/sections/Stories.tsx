"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Album } from "@/content/types";
import Img from "@/components/Img";
import { T, TH } from "@/components/T";

gsap.registerPlugin(ScrollTrigger);

export default function Stories({ albums }: { albums: Album[] }) {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const s = section.current;
    const t = track.current;
    if (!s || !t || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px)", () => {
      const distance = () => t.scrollWidth - window.innerWidth;
      gsap.to(t, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: s,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={section} id="stories" className="relative overflow-hidden bg-ink-2 py-24 md:flex md:h-[100svh] md:flex-col md:justify-center md:py-0">
      <div className="mb-10 flex items-end justify-between px-4 md:absolute md:inset-x-8 md:top-24 md:mb-0 md:px-0">
        <h2 className="font-display text-[clamp(44px,7vw,112px)] font-light leading-[0.9]">
          <TH k="stories.title" />
        </h2>
        <span className="label hidden md:block"><T k="stories.label" /></span>
      </div>

      <div
        ref={track}
        className="no-scrollbar flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 md:mt-28 md:gap-8 md:overflow-visible md:px-8"
      >
        {albums.map((a, i) => (
          <Link
            key={a.slug}
            href={`/work/${a.slug}/`}
            className="group w-[85vw] shrink-0 snap-start md:w-[62vw] lg:w-[54vw]"
          >
            <div className="relative aspect-[2.39/1] overflow-hidden bg-ink">
              <Img photo={a.cover} sizes="(min-width:768px) 60vw, 85vw" className="h-full w-full object-cover transition-transform duration-[1600ms] ease-expo group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/70 to-transparent" />
              <span className="label absolute bottom-3 left-3 !text-paper/80">
                Story {String(i + 1).padStart(2, "0")} · {a.photos.length} frames
              </span>
            </div>
            <div className="mt-5 grid gap-3 md:grid-cols-[1fr_1.2fr] md:gap-8">
              <div>
                <h3 className="font-display text-3xl font-light tracking-tight md:text-4xl">{a.title}</h3>
                <p className="label mt-2">
                  {a.place} · {a.date}
                </p>
              </div>
              <p className="text-sm leading-relaxed text-paper/70 md:text-base">{a.intro}</p>
            </div>
          </Link>
        ))}
        <div className="flex w-[40vw] shrink-0 items-center justify-center md:w-[30vw]">
          <Link href="#contact-sheet" className="font-display text-2xl italic text-paper/80 underline-offset-8 hover:underline md:text-3xl">
            <T k="stories.all" />
          </Link>
        </div>
      </div>
    </section>
  );
}
