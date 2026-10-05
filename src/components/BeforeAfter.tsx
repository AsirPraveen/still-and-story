"use client";

import { useRef, useState } from "react";
import type { Photo } from "@/content/types";
import Img from "./Img";

// Drag (or use arrow keys) to compare the straight-out-of-camera frame with the final edit.
export default function BeforeAfter({ before, after }: { before: Photo; after: Photo }) {
  const [pos, setPos] = useState(50);
  const box = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const move = (clientX: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  };

  return (
    <figure data-reveal className="rise">
      <div className="mb-6 flex items-end justify-between gap-4">
        <h2 className="font-display text-3xl font-light md:text-5xl">
          The <em>edit</em>
        </h2>
        <span className="label">Drag to compare</span>
      </div>
      <div
        ref={box}
        className="relative cursor-ew-resize touch-none select-none overflow-hidden bg-ink-2"
        style={{ aspectRatio: `${after.width} / ${after.height}` }}
        onPointerDown={(e) => {
          dragging.current = true;
          (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
          move(e.clientX);
        }}
        onPointerMove={(e) => dragging.current && move(e.clientX)}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
      >
        <Img photo={after} sizes="(min-width:1400px) 1400px, 100vw" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <Img photo={before} sizes="(min-width:1400px) 1400px, 100vw" className="h-full w-full object-cover" />
        </div>
        <span className="label absolute left-3 top-3 rounded-full bg-ink/70 px-3 py-1 !text-paper">Before</span>
        <span className="label absolute right-3 top-3 rounded-full bg-ink/70 px-3 py-1 !text-paper">After</span>
        <div className="absolute inset-y-0 w-px bg-paper" style={{ left: `${pos}%` }}>
          <button
            type="button"
            role="slider"
            aria-label="Before and after position"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(pos)}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft") setPos((p) => Math.max(0, p - 5));
              if (e.key === "ArrowRight") setPos((p) => Math.min(100, p + 5));
            }}
            className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-paper bg-ink/60 text-paper backdrop-blur"
          >
            ⟷
          </button>
        </div>
      </div>
      <figcaption className="label mt-3">
        {before.alt} → {after.alt}
      </figcaption>
    </figure>
  );
}
