"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { T } from "@/components/T";

gsap.registerPlugin(ScrollTrigger);

export default function Statement({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el.querySelectorAll("[data-w]"),
        // Dim words start at a muted grey that still meets 3:1 contrast for large text.
        { color: "#6f6a62" },
        {
          color: "#efe9df",
          stagger: 0.08,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: true },
        },
      );
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section id="statement" className="px-4 py-32 md:px-8 md:py-48">
      <div className="mx-auto grid max-w-[1400px] gap-10 md:grid-cols-12">
        <div className="md:col-span-3">
          <span className="label"><T k="statement.label" /></span>
        </div>
        {/* Screen readers get the sentence once; the word-by-word light-up is decorative. */}
        <p className="sr-only">{text}</p>
        <p ref={ref} aria-hidden className="font-display text-[clamp(30px,4.4vw,68px)] font-light leading-[1.08] tracking-[-0.02em] md:col-span-9">
          {text.split(" ").map((w, i) => (
            <span key={i} data-w className="inline-block pr-[0.25em]">
              {w}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
