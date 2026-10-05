"use client";

import { setLang, useEntry, useLang, useT, type Key } from "@/lib/i18n";

/** Translated text; usable from server components too. */
export function T({ k, vars }: { k: Key; vars?: Record<string, string | number> }) {
  return <>{useT()(k, vars)}</>;
}

/** Heading text with its emphasised word in italics, e.g. "Selected <em>work</em>". */
export function TH({ k }: { k: Key }) {
  const [a, b, c] = useEntry()(k);
  return (
    <>
      {a}
      {b && <em>{b}</em>}
      {c}
    </>
  );
}

/** EN / தமிழ் switch for the nav. */
export function LangToggle({ className = "" }: { className?: string }) {
  const lang = useLang();
  const next = lang === "en" ? "ta" : "en";
  return (
    <button
      type="button"
      onClick={() => setLang(next)}
      lang={next}
      aria-label={next === "ta" ? "தமிழில் காண்க (View in Tamil)" : "View in English"}
      className={`label !text-paper/80 transition-colors hover:!text-paper ${className}`}
    >
      {next === "ta" ? "தமிழ்" : "EN"}
    </button>
  );
}
