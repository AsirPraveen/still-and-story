"use client";

import { useEffect, useState } from "react";

// Signature 3: scroll progress shown as a 36-exposure roll.
export default function FrameCounter() {
  const [frame, setFrame] = useState(1);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      setFrame(1 + Math.round(p * 35));
      // Stay out of the hero; appear once the roll starts.
      setVisible(window.scrollY > window.innerHeight * 0.7);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const n = String(frame).padStart(2, "0");
  return (
    <div
      className={`pointer-events-none fixed bottom-5 left-4 z-40 hidden items-center gap-3 font-mono text-[11px] tracking-[0.14em] text-paper/70 mix-blend-difference transition-opacity duration-700 md:left-8 md:flex ${
        visible ? "opacity-100" : "opacity-0"
      }`}
      aria-hidden
    >
      <span className="h-1.5 w-1.5 rounded-full bg-accent" />
      <span>
        FRAME <span className="text-paper tabular-nums">{n}</span> / 36
      </span>
      <span className="relative h-px w-24 bg-paper/25">
        <span className="absolute inset-y-0 left-0 bg-paper transition-[width] duration-300" style={{ width: `${(frame / 36) * 100}%` }} />
      </span>
    </div>
  );
}
