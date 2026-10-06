"use client";

import { useEffect, useState } from "react";

type Props = {
  /** Exposures on the roll (36 is a classic film roll). */
  total?: number;
  /** Hide until the visitor has scrolled this many viewport-heights (keeps it out of the hero). */
  appearAfter?: number;
  label?: string;
};

/** Scroll progress shown as a film roll: "FRAME 07 / 36". Desktop only; decorative. */
export default function FrameCounter({ total = 36, appearAfter = 0.7, label = "FRAME" }: Props) {
  const [frame, setFrame] = useState(1);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      setFrame(1 + Math.round(p * (total - 1)));
      setVisible(window.scrollY > window.innerHeight * appearAfter);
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
  }, [total, appearAfter]);

  const pad = String(total).length;
  return (
    <div
      className={`pointer-events-none fixed bottom-5 left-4 z-40 hidden items-center gap-3 font-mono text-[11px] tracking-[0.14em] text-paper/70 mix-blend-difference transition-opacity duration-700 md:left-8 md:flex ${
        visible ? "opacity-100" : "opacity-0"
      }`}
      aria-hidden
    >
      <span className="h-1.5 w-1.5 rounded-full bg-accent" />
      <span>
        {label} <span className="text-paper tabular-nums">{String(frame).padStart(pad, "0")}</span> / {total}
      </span>
      <span className="relative h-px w-24 bg-paper/25">
        <span className="absolute inset-y-0 left-0 bg-paper transition-[width] duration-300" style={{ width: `${(frame / total) * 100}%` }} />
      </span>
    </div>
  );
}
