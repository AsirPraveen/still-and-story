"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { EVENTS, track } from "@/lib/track";
import { LangToggle, T } from "@/components/T";
import type { Key } from "@/lib/i18n";

const LINKS: { href: string; k: Key }[] = [
  { href: "/#work", k: "nav.work" },
  { href: "/#stories", k: "nav.stories" },
  { href: "/#films", k: "nav.films" },
  { href: "/#about", k: "nav.about" },
  { href: "/journal/", k: "nav.journal" },
];

export default function Nav({ name, announcement }: { name: string; announcement?: string }) {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);

  // Hide on scroll down, show on scroll up.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setHidden(y > 120 && y > last);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-transform duration-700 ease-expo ${hidden && !open ? "-translate-y-full" : ""}`}
      >
        {announcement && <div className="bg-accent px-4 py-2 text-center text-xs text-ink md:text-sm">{announcement}</div>}
        <div className="flex items-center justify-between px-4 py-5 mix-blend-difference md:px-8">
          <Link href="/" className="font-display text-lg tracking-tight text-paper md:text-xl" onClick={() => setOpen(false)}>
            {name}
          </Link>
          <nav className="hidden items-center gap-10 md:flex" aria-label="Main">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="label !text-paper/80 transition-colors hover:!text-paper">
                <T k={l.k} />
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-4">
            <LangToggle />
            <Link
              href="/#enquire"
              onClick={() => track(EVENTS.bookClick, { from: "nav" })}
              className="label hidden rounded-full border border-paper/40 px-5 py-2.5 !text-paper transition-colors hover:border-paper md:inline-block"
            >
              <T k="nav.book" />
            </Link>
            <button
              type="button"
              className="label flex h-10 items-center gap-2 !text-paper md:hidden"
              aria-expanded={open}
              aria-controls="menu"
              onClick={() => setOpen((o) => !o)}
            >
              <T k={open ? "nav.close" : "nav.menu"} />
            </button>
          </div>
        </div>
      </header>

      <div
        id="menu"
        className={`fixed inset-0 z-40 flex flex-col justify-end bg-ink px-4 pb-10 pt-24 transition-[clip-path] duration-700 ease-expo md:hidden ${
          open ? "[clip-path:inset(0_0_0_0)]" : "pointer-events-none [clip-path:inset(0_0_100%_0)]"
        }`}
      >
        <nav className="flex flex-col gap-2" aria-label="Mobile">
          {[...LINKS, { href: "/#enquire", k: "nav.book" as Key }].map((l, i) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="flex items-baseline gap-4 border-b border-line py-3 font-display text-5xl tracking-tight text-paper"
            >
              <span className="label w-6">{String(i + 1).padStart(2, "0")}</span>
              <T k={l.k} />
            </Link>
          ))}
        </nav>
      </div>
    </>
  );
}
