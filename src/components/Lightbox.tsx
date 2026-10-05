"use client";

import { useEffect, useRef, useState } from "react";
import type { Photo } from "@/content/types";
import { imgUrl, srcSet } from "@/lib/img";
import { EVENTS, track } from "@/lib/track";

type Props = {
  photos: Photo[];
  index: number;
  title: string;
  place: string;
  onClose: () => void;
  onIndex: (i: number) => void;
  /** Show a Share button (public albums only, never private client galleries). */
  shareable?: boolean;
};

export default function Lightbox({ photos, index, title, place, onClose, onIndex, shareable }: Props) {
  const photo = photos[index];
  const [exif, setExif] = useState(false);
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = window.location.href; // the album keeps ?photo=N in the address bar
    track(EVENTS.photoShare, { title });
    if (navigator.share) {
      try {
        await navigator.share({ title: `${title} — frame ${index + 1}`, url });
      } catch {} // dismissed
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link", url); // clipboard blocked (permissions, insecure context)
    }
  };
  const startX = useRef<number | null>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  const go = (d: number) => onIndex((index + d + photos.length) % photos.length);

  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    closeBtn.current?.focus();
    const lenis = (window as unknown as { __lenis?: { stop(): void; start(): void } }).__lenis;
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    return () => {
      lenis?.start();
      document.documentElement.style.overflow = "";
      prevFocus?.focus();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
      if (e.key.toLowerCase() === "i") setExif((v) => !v);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // Preload neighbours so arrows feel instant.
  useEffect(() => {
    [1, -1].forEach((d) => {
      const p = photos[(index + d + photos.length) % photos.length];
      const im = new Image();
      im.src = imgUrl(p, 1600);
    });
  }, [index, photos]);

  return (
    <div
      className="fixed inset-0 z-[80] flex flex-col bg-ink/97 backdrop-blur"
      role="dialog"
      aria-modal="true"
      aria-label={`${title}, photo ${index + 1} of ${photos.length}`}
      onPointerDown={(e) => (startX.current = e.clientX)}
      onPointerUp={(e) => {
        if (startX.current === null) return;
        const dx = e.clientX - startX.current;
        startX.current = null;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
      }}
    >
      <div className="flex items-center justify-between px-4 py-4 md:px-8">
        <span className="label tabular-nums !text-paper">
          {String(index + 1).padStart(2, "0")} / {String(photos.length).padStart(2, "0")}
        </span>
        <div className="flex items-center gap-6">
          {photo.exif && (
            <button type="button" className="label hover:!text-paper" onClick={() => setExif((v) => !v)} aria-pressed={exif}>
              Behind the frame (i)
            </button>
          )}
          {shareable && (
            <button type="button" className="label hover:!text-paper" onClick={share}>
              {copied ? "Link copied" : "Share"}
            </button>
          )}
          <button ref={closeBtn} type="button" className="label !text-paper" onClick={onClose}>
            Close ✕
          </button>
        </div>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 md:px-20">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={photo.src + index}
          src={imgUrl(photo, 1600)}
          srcSet={srcSet(photo)}
          sizes="90vw"
          alt={photo.alt}
          className="max-h-full max-w-full animate-[lbin_700ms_cubic-bezier(0.22,1,0.36,1)] select-none object-contain"
          draggable={false}
        />

        {exif && photo.exif && (
          <dl className="absolute bottom-4 right-4 grid grid-cols-[auto_auto] gap-x-6 gap-y-1 border border-line bg-ink/90 p-4 font-mono text-[11px] tracking-[0.08em] text-paper/85 md:right-20">
            <dt className="text-smoke">CAMERA</dt>
            <dd>{photo.exif.camera}</dd>
            <dt className="text-smoke">LENS</dt>
            <dd>{photo.exif.lens}</dd>
            <dt className="text-smoke">EXPOSURE</dt>
            <dd>
              {photo.exif.aperture} · {photo.exif.shutter} · ISO {photo.exif.iso}
            </dd>
          </dl>
        )}

        <button type="button" onClick={() => go(-1)} className="absolute inset-y-0 left-0 hidden w-20 items-center justify-center text-2xl text-paper/50 hover:text-paper md:flex" aria-label="Previous photo">
          ←
        </button>
        <button type="button" onClick={() => go(1)} className="absolute inset-y-0 right-0 hidden w-20 items-center justify-center text-2xl text-paper/50 hover:text-paper md:flex" aria-label="Next photo">
          →
        </button>
      </div>

      <div className="flex items-baseline justify-between gap-4 px-4 py-5 md:px-8">
        <span className="font-display text-xl font-light">{title}</span>
        <span className="label">{place}</span>
      </div>
    </div>
  );
}
