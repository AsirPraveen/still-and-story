"use client";

import { useEffect, useRef, useState } from "react";
import type { Settings } from "@/content/types";
import Img from "@/components/Img";
import { T, TH } from "@/components/T";

function CountUp({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      raf = requestAnimationFrame(() => setN(to));
      return () => cancelAnimationFrame(raf);
    }
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - start) / 1600);
        setN(Math.round(to * (1 - Math.pow(1 - p, 4))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to]);
  return (
    <span ref={ref} className="tabular-nums">
      {n}
      {suffix}
    </span>
  );
}

export default function About({ settings }: { settings: Settings }) {
  const { about } = settings;
  return (
    <section id="about" className="bg-paper px-4 py-32 text-ink md:px-8 md:py-48">
      <div className="mx-auto grid max-w-[1400px] gap-12 md:grid-cols-12 md:gap-6">
        <div className="md:col-span-5" data-reveal>
          <div className="relative aspect-[4/5] overflow-hidden">
            <div className="develop h-full w-full">
              <Img photo={about.portrait} sizes="(min-width:768px) 40vw, 100vw" className="h-full w-full object-cover" />
            </div>
          </div>
          <p className="label mt-3 !text-ink/60">{settings.photographer} · Self-portrait</p>
        </div>

        <div className="md:col-span-6 md:col-start-7 md:pt-16" data-reveal>
          <span className="label !text-ink/60"><T k="about.label" /></span>
          <h2 className="rack mt-6 font-display text-[clamp(40px,5.6vw,88px)] font-light leading-[0.95]">
            <TH k="about.title" />
          </h2>
          <div className="mt-10 space-y-5 text-base leading-relaxed text-ink/80 md:text-lg">
            {about.paragraphs.map((p, i) => (
              <p key={i} className="rise" style={{ ["--d" as string]: `${200 + i * 120}ms` }}>
                {p}
              </p>
            ))}
          </div>
          <dl className="mt-14 grid grid-cols-3 gap-4 border-t border-ink/15 pt-8">
            {about.numbers.map((n) => (
              <div key={n.label}>
                <dd className="font-display text-[clamp(36px,4.5vw,64px)] font-light leading-none">
                  <CountUp to={n.value} suffix={n.suffix} />
                </dd>
                <dt className="label mt-3 !text-ink/60">{n.label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
