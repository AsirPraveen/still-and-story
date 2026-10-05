"use client";

import { useRef, useState } from "react";
import type { Service } from "@/content/types";
import { inr } from "@/lib/format";
import { EVENTS, track } from "@/lib/track";

export type Prefill = { shootType: string; message: string };

// Answers "how much?" before the visitor has to ask; the result can be sent straight into the enquiry form.
export default function QuoteEstimator({ services }: { services: Service[] }) {
  const [si, setSi] = useState(0);
  const s = services[si];
  const [hours, setHours] = useState(s.baseHours);
  const [picked, setPicked] = useState<string[]>([]);

  const choose = (i: number) => {
    setSi(i);
    setHours(services[i].baseHours);
    setPicked([]);
  };

  const extraHours = Math.max(0, hours - s.baseHours);
  const addOnTotal = s.addOns.filter((a) => picked.includes(a.name)).reduce((t, a) => t + a.price, 0);
  const total = s.basePrice + extraHours * s.extraHourPrice + addOnTotal;

  // Count a visitor as having used the estimator once, on their first change.
  const used = useRef(false);
  const touched = () => {
    if (used.current) return;
    used.current = true;
    track(EVENTS.estimateUsed);
  };

  const send = () => {
    track(EVENTS.estimateSent, { service: s.name, total });
    const lines = [
      `Estimate from the website: ${s.name}, ${hours} hours`,
      picked.length ? `Add-ons: ${picked.join(", ")}` : "",
      `Estimated total: ${inr(total)}`,
    ].filter(Boolean);
    const detail: Prefill = { shootType: s.name, message: lines.join("\n") };
    window.dispatchEvent(new CustomEvent<Prefill>("prefill-enquiry", { detail }));
    const target = document.getElementById("enquire");
    const lenis = (window as unknown as { __lenis?: { scrollTo(t: Element): void } }).__lenis;
    if (!target) return;
    if (lenis) lenis.scrollTo(target);
    else target.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="mt-20 grid gap-10 border border-line p-6 md:grid-cols-12 md:p-10" data-reveal>
      <div className="md:col-span-4">
        <span className="label">Instant estimate</span>
        <h3 className="mt-4 font-display text-3xl font-light leading-tight md:text-4xl">
          What would <em>yours</em> cost?
        </h3>
        <p className="mt-4 text-sm leading-relaxed text-paper/70">A starting point, not a final quote. Every day is different, and I&apos;ll confirm the details with you.</p>
      </div>

      <div className="space-y-8 md:col-span-5">
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Type of shoot">
          {services.map((x, i) => (
            <button
              key={x.name}
              type="button"
              role="radio"
              aria-checked={i === si}
              onClick={() => {
                touched();
                choose(i);
              }}
              className={`rounded-full border px-4 py-2 text-sm transition-colors ${i === si ? "border-accent bg-accent text-ink" : "border-line text-paper/80 hover:border-paper/40"}`}
            >
              {x.name}
            </button>
          ))}
        </div>

        <label className="block">
          <span className="flex justify-between">
            <span className="label">Hours of coverage</span>
            <span className="font-mono text-sm tabular-nums">{hours} h</span>
          </span>
          <input
            type="range"
            min={Math.max(1, s.baseHours - 1)}
            max={s.baseHours + 6}
            value={hours}
            onChange={(e) => {
              touched();
              setHours(Number(e.target.value));
            }}
            className="mt-3 w-full accent-[var(--accent)]"
          />
          <span className="label mt-1 block !text-[10px]">
            {s.baseHours} h included · extra hours {inr(s.extraHourPrice)} each
          </span>
        </label>

        <fieldset className="space-y-2">
          <legend className="label mb-3">Add-ons</legend>
          {s.addOns.map((a) => (
            <label key={a.name} className="flex cursor-pointer items-center justify-between gap-4 border-b border-line py-2 text-sm">
              <span className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={picked.includes(a.name)}
                  onChange={(e) => {
                    touched();
                    setPicked((p) => (e.target.checked ? [...p, a.name] : p.filter((n) => n !== a.name)));
                  }}
                  className="accent-[var(--accent)]"
                />
                {a.name}
              </span>
              <span className="font-mono text-xs text-smoke">+{inr(a.price)}</span>
            </label>
          ))}
        </fieldset>
      </div>

      <div className="flex flex-col justify-between gap-8 md:col-span-3 md:border-l md:border-line md:pl-8">
        <div>
          <span className="label">Estimated total</span>
          <p className="mt-2 font-display text-5xl font-light tabular-nums" aria-live="polite">
            {inr(total)}
          </p>
          <p className="mt-2 text-xs text-smoke">Travel outside the city is quoted separately.</p>
        </div>
        <button type="button" onClick={send} className="rounded-full bg-accent px-6 py-3.5 font-medium text-ink transition-transform hover:-translate-y-0.5">
          Send this to me →
        </button>
      </div>
    </div>
  );
}
