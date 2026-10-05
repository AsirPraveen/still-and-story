"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";

// Signature 1: an aperture iris that opens onto the site. Once per session, skippable by reduced motion.
// Rounded so server and client render identical numbers (avoids hydration mismatch).
const r4 = (n: number) => Math.round(n * 1e4) / 1e4;
const HEX = Array.from({ length: 6 }, (_, i) => {
  const a = (Math.PI / 3) * i;
  return [r4(Math.cos(a)), r4(Math.sin(a))] as const;
});
const HEX_POINTS = HEX.map(([x, y]) => `${x},${y}`).join(" ");
// Each blade edge: start at vertex i+1 and continue outward along edge i.
const BLADES = HEX.map(([x1, y1], i) => {
  const [x2, y2] = HEX[(i + 1) % 6];
  return { x1: x2, y1: y2, x2: r4(x2 + (x2 - x1) * 8), y2: r4(y2 + (y2 - y1) * 8) };
});

function seen() {
  try {
    return sessionStorage.getItem("ss-intro") === "1";
  } catch {
    return false;
  }
}

export default function Intro({ name }: { name: string }) {
  const [done, setDone] = useState(false);
  const iris = useRef<SVGGElement>(null);
  const mask = useRef<SVGGElement>(null);
  const label = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || seen()) {
      root.classList.add("intro-done");
      const skip = requestAnimationFrame(() => setDone(true));
      return () => cancelAnimationFrame(skip);
    }
    root.style.overflow = "hidden";
    const state = { s: 0.0001, r: 0, n: 0 };
    const apply = () => {
      const t = `rotate(${state.r}) scale(${state.s})`;
      iris.current?.setAttribute("transform", t);
      mask.current?.setAttribute("transform", t);
    };
    apply();

    const tl = gsap.timeline({
      onComplete: () => {
        try {
          sessionStorage.setItem("ss-intro", "1");
        } catch {}
        root.style.overflow = "";
        setDone(true);
      },
    });
    tl.to(state, {
      n: 100,
      duration: 0.7,
      ease: "power2.inOut",
      onUpdate: () => {
        if (count.current) count.current.textContent = String(Math.round(state.n)).padStart(3, "0");
      },
    })
      .to(label.current, { opacity: 0, y: -8, duration: 0.3, ease: "power2.in" })
      .add(() => root.classList.add("intro-done"))
      .to(state, { s: 280, r: 75, duration: 1.15, ease: "expo.in", onUpdate: apply }, "<");

    return () => {
      tl.kill();
      root.style.overflow = "";
    };
  }, []);

  if (done) return null;

  return (
    <div className="fixed inset-0 z-[70]" aria-hidden>
      <svg className="absolute inset-0 h-full w-full" viewBox="-100 -100 200 200" preserveAspectRatio="xMidYMid slice">
        <defs>
          <mask id="aperture">
            <rect x="-400" y="-400" width="800" height="800" fill="white" />
            <g ref={mask}>
              <polygon points={HEX_POINTS} fill="black" />
            </g>
          </mask>
        </defs>
        <rect x="-400" y="-400" width="800" height="800" fill="var(--ink)" mask="url(#aperture)" />
        <g ref={iris}>
          {BLADES.map((b, i) => (
            <line key={i} {...b} stroke="rgba(239,233,223,0.22)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          ))}
        </g>
      </svg>
      <div ref={label} className="absolute inset-0 flex flex-col items-center justify-center gap-4">
        <span className="font-display text-2xl tracking-tight text-paper md:text-3xl">{name}</span>
        <span className="label">
          Developing <span ref={count} className="tabular-nums text-paper">000</span>
        </span>
      </div>
    </div>
  );
}
