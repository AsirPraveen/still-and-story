"use client";

import { useEffect, useState } from "react";
import type { Film } from "@/content/types";
import Img from "@/components/Img";
import { youtubeId } from "@/lib/format";
import { EVENTS, track } from "@/lib/track";
import { T, TH } from "@/components/T";

function useTimecode(running: boolean) {
  const [f, setF] = useState(0);
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setF((n) => n + 1), 1000 / 24);
    return () => clearInterval(t);
  }, [running]);
  const s = Math.floor(f / 24);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `00:${pad(Math.floor(s / 60))}:${pad(s % 60)}:${pad(f % 24)}`;
}

export default function Films({ films }: { films: Film[] }) {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [hover, setHover] = useState(false);
  const tc = useTimecode(hover && !playing);
  const film = films[active];

  const choose = (i: number) => {
    setActive(i);
    setPlaying(false);
  };

  return (
    <section id="films" className="px-4 py-32 md:px-8 md:py-48">
      <div className="mx-auto max-w-[1400px]">
        <div className="mb-12 flex items-end justify-between gap-6 md:mb-16" data-reveal>
          <h2 className="rack font-display text-[clamp(44px,7vw,112px)] font-light leading-[0.9]">
            <TH k="films.title" />
          </h2>
          <span className="label hidden md:block"><T k="films.label" /></span>
        </div>

        <div
          className="relative aspect-[2.39/1] overflow-hidden bg-ink-2"
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
        >
          {playing ? (
            <iframe
              className="absolute inset-0 h-full w-full"
              src={`https://www.youtube-nocookie.com/embed/${youtubeId(film.youtubeId)}?autoplay=1&rel=0&modestbranding=1`}
              title={film.title}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
            />
          ) : (
            <button type="button" className="group absolute inset-0 block h-full w-full text-left" onClick={() => {
                setPlaying(true);
                track(EVENTS.filmPlay, { film: film.title });
              }} aria-label={`Play ${film.title}`}>
              <Img key={film.poster.src} photo={film.poster} sizes="100vw" className="h-full w-full object-cover transition-transform duration-[1600ms] ease-expo group-hover:scale-[1.03]" />
              <div className="absolute inset-0 bg-ink/30" />
              <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-paper/60 backdrop-blur-sm transition-transform duration-500 ease-expo group-hover:scale-110 md:h-24 md:w-24">
                <svg viewBox="0 0 24 24" className="ml-1 h-5 w-5 fill-paper md:h-7 md:w-7" aria-hidden>
                  <path d="M7 4.5v15l13-7.5z" />
                </svg>
              </span>
            </button>
          )}
          {/* Camera HUD: outside the button so its text isn't part of the button's name */}
          {!playing && (
              <div aria-hidden className="pointer-events-none absolute inset-3 font-mono text-[10px] tracking-[0.14em] text-paper/85 md:inset-6 md:text-[11px]">
                <span className="absolute left-0 top-0 flex items-center gap-2">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-grease" /> REC
                </span>
                <span className="absolute right-0 top-0">4K · 24 FPS</span>
                <span className="absolute bottom-0 left-0 tabular-nums">{tc}</span>
                <span className="absolute bottom-0 right-0">{film.duration}</span>
                {/* corner brackets */}
                <span className="absolute left-0 top-6 h-4 w-4 border-l border-t border-paper/50 md:top-8" />
                <span className="absolute right-0 top-6 h-4 w-4 border-r border-t border-paper/50 md:top-8" />
                <span className="absolute bottom-6 left-0 h-4 w-4 border-b border-l border-paper/50 md:bottom-8" />
                <span className="absolute bottom-6 right-0 h-4 w-4 border-b border-r border-paper/50 md:bottom-8" />
              </div>
            )}
        </div>

        <div className="mt-4 flex items-baseline justify-between border-b border-line pb-4">
          <h3 className="font-display text-2xl font-light md:text-3xl">{film.title}</h3>
          <span className="label">{film.kind}</span>
        </div>

        <ul className="no-scrollbar mt-6 flex gap-4 overflow-x-auto md:grid md:grid-cols-4 md:overflow-visible">
          {films.map((f, i) => (
            <li key={f.title + i} className="w-[60vw] shrink-0 md:w-auto">
              <button type="button" onClick={() => choose(i)} className="group block w-full text-left" aria-pressed={i === active}>
                <div className={`relative aspect-[2.39/1] overflow-hidden transition-opacity ${i === active ? "opacity-100" : "opacity-50 group-hover:opacity-90"}`}>
                  <Img photo={f.poster} sizes="(min-width:768px) 25vw, 60vw" className="h-full w-full object-cover" />
                  {i === active && <span className="absolute inset-x-0 bottom-0 h-0.5 bg-accent" />}
                </div>
                <span className="label mt-2 block">
                  {String(i + 1).padStart(2, "0")} · {f.title} · {f.duration}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
