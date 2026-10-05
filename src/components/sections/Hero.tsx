"use client";

import { useEffect, useRef, useState } from "react";
import type { Settings } from "@/content/types";
import Img from "@/components/Img";
import { imgUrl, videoUrl } from "@/lib/img";
import PlayPause from "@/components/PlayPause";
import { useAutoplay } from "@/lib/useReducedMotion";
import { T } from "@/components/T";

export default function Hero({ settings }: { settings: Settings }) {
  const slides = settings.heroImages;
  const [i, setI] = useState(0);
  const [playing, toggle] = useAutoplay();
  const video = useRef<HTMLVideoElement>(null);
  const moves = Boolean(settings.heroVideo) || slides.length > 1;

  useEffect(() => {
    if (settings.heroVideo) {
      if (playing) video.current?.play().catch(() => {});
      else video.current?.pause();
      return;
    }
    if (!playing || slides.length < 2) return;
    const t = setInterval(() => setI((n) => (n + 1) % slides.length), 6000);
    return () => clearInterval(t);
  }, [settings.heroVideo, slides.length, playing]);

  return (
    <section className="relative h-[100svh] min-h-[560px] overflow-hidden bg-ink" aria-label="Introduction">
      <div className="absolute inset-0">
        {settings.heroVideo ? (
          <video
            ref={video}
            className="h-full w-full object-cover"
            poster={slides[0] ? imgUrl(slides[0], 1600) : undefined}
            autoPlay={playing}
            muted
            loop
            playsInline
            preload="metadata"
            aria-label="Showreel"
          >
            {/* Phones get the vertical cut when there is one; <source media> picks per screen. */}
            {settings.heroVideoMobile && <source media="(max-width: 767px)" src={videoUrl(settings.heroVideoMobile, 900)} />}
            <source src={videoUrl(settings.heroVideo, 1920)} />
          </video>
        ) : (
          slides.map((s, n) => (
            <div
              key={s.src}
              className="absolute inset-0 transition-opacity duration-[1800ms] ease-in-out"
              style={{ opacity: n === i ? 1 : 0 }}
              aria-hidden={n !== i}
            >
              <div
                key={n === i ? `on-${i}` : "off"}
                className="h-full w-full"
                style={{ animation: n === i ? "kenburns 9s cubic-bezier(0.22,1,0.36,1) forwards" : undefined, animationPlayState: playing ? "running" : "paused" }}
              >
                <Img photo={s} priority={n === 0} className="h-full w-full object-cover" />
              </div>
            </div>
          ))
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-ink/60 via-ink/10 to-ink/90" />
      </div>

      <div className="relative z-10 flex h-full flex-col justify-end px-4 pb-24 md:px-8 md:pb-10">
        <div className="hero-rise mb-6 flex items-center gap-3" style={{ ["--d" as string]: "0.6s" }}>
          <span className="h-px w-10 bg-accent" />
          <span className="label !text-paper/80"><T k="hero.kicker" /></span>
        </div>

        <h1 className="font-display font-light leading-[0.82] text-paper">
          <span className="hero-rack block text-[clamp(72px,17vw,260px)]">Light,</span>
          <span
            className="hero-rack block pl-[12vw] text-[clamp(72px,17vw,260px)] italic"
            style={{ ["--d" as string]: "0.6s" }}
          >
            kept.
          </span>
        </h1>

        <div className="hero-rise mt-8 grid grid-cols-2 items-end gap-4 md:grid-cols-3" style={{ ["--d" as string]: "1.1s" }}>
          <p className="max-w-xs text-sm leading-relaxed text-paper/75 md:text-base">
            Weddings, portraits and films by {settings.photographer}. Based in {settings.city}, travelling across India.
          </p>
          <div className="hidden items-center justify-center gap-3 md:flex">
            {!settings.heroVideo && (
              <span className="label tabular-nums !text-paper/60">
                {String(i + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
              </span>
            )}
            {moves && <PlayPause playing={playing} onToggle={toggle} label="slideshow" />}
          </div>
          <div className="flex items-center justify-end gap-4">
          {moves && <PlayPause playing={playing} onToggle={toggle} label="slideshow" className="md:hidden" />}
          <a href="#statement" className="group flex items-center justify-end gap-3">
            <span className="label !text-paper/80 group-hover:!text-paper"><T k="hero.scroll" /></span>
            <span className="relative block h-10 w-px overflow-hidden bg-paper/20">
              <span className="absolute inset-x-0 top-0 h-1/2 animate-[scrollcue_2s_ease-in-out_infinite] bg-paper" />
            </span>
          </a>
          </div>
        </div>
      </div>
    </section>
  );
}
