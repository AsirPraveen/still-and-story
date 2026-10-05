"use client";

import { useEffect, useRef, useState } from "react";
import type { Album } from "@/content/types";
import Img from "./Img";
import Lightbox from "./Lightbox";
import { EVENTS, track } from "@/lib/track";

// Album body: an editorial rhythm of wide and paired frames, opening into the lightbox.
export default function Gallery({ album }: { album: Album }) {
  const [open, setOpen] = useState<number | null>(null);
  const photos = album.photos;

  // Shareable links: /work/<album>/?photo=7 opens straight onto that frame.
  useEffect(() => {
    const n = Number(new URLSearchParams(window.location.search).get("photo"));
    if (!Number.isInteger(n) || n < 1 || n > photos.length) return;
    let live = true;
    Promise.resolve().then(() => live && setOpen(n - 1));
    return () => {
      live = false;
    };
  }, [photos.length]);

  // Keep the address bar in step with the open photo, without adding history entries.
  // Untouched until a photo has opened, so an incoming ?photo=N link isn't stripped on load.
  const opened = useRef(false);
  useEffect(() => {
    if (open === null && !opened.current) return;
    opened.current = true;
    const url = new URL(window.location.href);
    if (open === null) url.searchParams.delete("photo");
    else url.searchParams.set("photo", String(open + 1));
    window.history.replaceState(window.history.state, "", url);
  }, [open]);

  // Rhythm: one wide frame, then a pair, repeating.
  const rows: number[][] = [];
  for (let i = 0; i < photos.length; ) {
    if (rows.length % 2 === 0) {
      rows.push([i]);
      i += 1;
    } else {
      rows.push(i + 1 < photos.length ? [i, i + 1] : [i]);
      i += 2;
    }
  }

  return (
    <>
      <div className="space-y-4 md:space-y-6">
        {rows.map((row, r) => (
          <div key={r} className={`grid gap-4 md:gap-6 ${row.length === 2 ? "md:grid-cols-2" : ""} ${row.length === 1 && r % 4 === 2 ? "md:mx-[16%]" : ""}`}>
            {row.map((i, k) => {
              const p = photos[i];
              return (
                <button
                  key={i}
                  type="button"
                  data-reveal
                  onClick={() => {
                    setOpen(i);
                    track(EVENTS.lightboxOpen, { album: album.slug });
                  }}
                  className={`group relative block overflow-hidden bg-ink-2 ${k === 1 ? "md:mt-24" : ""}`}
                  aria-label={`Open photo ${i + 1}`}
                  style={{ aspectRatio: `${p.width} / ${p.height}` }}
                >
                  <div className="develop h-full w-full">
                    <Img photo={p} sizes={row.length === 2 ? "(min-width:768px) 50vw, 100vw" : "100vw"} className="h-full w-full object-cover transition-transform duration-[1400ms] ease-expo group-hover:scale-[1.03]" />
                  </div>
                  <span className="label absolute bottom-3 left-3 !text-paper/0 transition-colors duration-500 group-hover:!text-paper/90">
                    {String(i + 1).padStart(2, "0")} · View
                  </span>
                </button>
              );
            })}
          </div>
        ))}
      </div>
      {open !== null && (
        <Lightbox photos={photos} index={open} title={album.title} place={`${album.place} · ${album.date}`} onClose={() => setOpen(null)} onIndex={setOpen} shareable />
      )}
    </>
  );
}
