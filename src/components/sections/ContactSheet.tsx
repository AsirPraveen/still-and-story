"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Album, Category } from "@/content/types";
import Img from "@/components/Img";
import { T, TH } from "@/components/T";
import type { Key } from "@/lib/i18n";

// Signature 4: the work index as a film contact sheet; hover circles a frame in grease pencil.
export default function ContactSheet({ albums, categories }: { albums: Album[]; categories: ("All" | Category)[] }) {
  const [filter, setFilter] = useState<"All" | Category>("All");
  const shown = useMemo(() => (filter === "All" ? albums : albums.filter((a) => a.category === filter)), [albums, filter]);
  const available = categories.filter((c) => c === "All" || albums.some((a) => a.category === c));

  return (
    <section id="contact-sheet" className="px-4 py-32 md:px-8 md:py-48">
      <div className="mx-auto max-w-[1400px]">
        <div className="mb-10 grid gap-8 md:mb-14 md:grid-cols-12" data-reveal>
          <div className="md:col-span-7">
            <h2 className="rack font-display text-[clamp(44px,7vw,112px)] font-light leading-[0.9]">
              <TH k="sheet.title" />
            </h2>
          </div>
          <p className="rise text-sm leading-relaxed text-paper/70 md:col-span-4 md:col-start-9 md:self-end md:text-base">
            <T k="sheet.text" />
          </p>
        </div>

        <div className="no-scrollbar -mx-4 mb-6 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0" role="tablist" aria-label="Filter by category">
          {available.map((c) => (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={filter === c}
              onClick={() => setFilter(c)}
              className={`label shrink-0 rounded-full border px-4 py-2 transition-colors ${
                filter === c ? "border-accent !text-paper" : "border-line hover:border-paper/40 hover:!text-paper"
              }`}
            >
              <T k={`cat.${c}` as Key} />
            </button>
          ))}
        </div>

        <div className="rounded-sm bg-[#16130f] p-2 md:p-4">
          <ul className="grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-3">
            {shown.map((a) => {
              const n = albums.indexOf(a) + 1;
              return (
                <li key={a.slug} data-reveal className={`rise ${a.featured ? "select" : ""}`}>
                  <Link href={`/work/${a.slug}/`} className="frame group relative block outline-none">
                    <div className="sprockets" />
                    <div className="relative aspect-[3/2] overflow-hidden bg-ink">
                      <Img
                        photo={a.cover}
                        sizes="(min-width:768px) 25vw, 50vw"
                        max={800}
                        className="h-full w-full object-cover opacity-80 grayscale-[35%] transition duration-700 ease-expo group-hover:opacity-100 group-hover:grayscale-0"
                      />
                      <svg className="grease pointer-events-none absolute -inset-1 h-[calc(100%+8px)] w-[calc(100%+8px)]" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
                        <path
                          d="M18 58 C10 22, 80 6, 92 40 C100 74, 40 98, 14 76 C4 66, 12 44, 34 34"
                          pathLength={1}
                          fill="none"
                          stroke="var(--grease)"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>
                    <div className="sprockets" />
                    <div className="flex items-baseline justify-between px-1 pb-1 font-mono text-[10px] tracking-[0.12em] text-[#d98a3a]/90">
                      <span>S&S 400</span>
                      <span>▸ {String(n).padStart(2, "0")}A</span>
                    </div>
                    <div className="px-1 pb-2">
                      <p className="font-display text-lg leading-tight text-paper md:text-xl">{a.title}</p>
                      <p className="label mt-1 !text-[10px]">
                        {a.category} · {a.place}
                      </p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
