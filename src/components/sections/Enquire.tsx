"use client";

import { useEffect, useRef, useState } from "react";
import type { BlockedDate, Service, Settings } from "@/content/types";
import { enquiryText, loadBlockedDates, sendEnquiry, whatsappLink, type Enquiry } from "@/lib/enquiry";
import { today } from "@/lib/format";
import { EVENTS, track } from "@/lib/track";
import type { Prefill } from "@/components/QuoteEstimator";
const BUDGETS = ["Under ₹25k", "₹25k – ₹75k", "₹75k – ₹1.5L", "₹1.5L +", "Not sure yet"];

const field =
  "w-full border-0 border-b border-line bg-transparent px-0 py-3 text-lg text-paper placeholder:text-smoke/70 focus:border-accent focus:outline-none focus:ring-0 md:text-xl";

type Props = { settings: Settings; services: Service[]; fallbackBlocked: BlockedDate[] };

export default function Enquire({ settings, services, fallbackBlocked }: Props) {
  const types = [...services.map((s) => s.name), "Film only", "Something else"];
  const [shootType, setShootType] = useState(types[0]);
  const [message, setMessage] = useState("");
  const [date, setDate] = useState("");
  const [blocked, setBlocked] = useState<Set<string> | null>(null);

  // Availability is fetched the first time the visitor touches the form, so the
  // database SDK never loads for people who only browse the photos.
  const requested = useRef(false);
  const loadAvailability = () => {
    if (requested.current) return;
    requested.current = true;
    loadBlockedDates(fallbackBlocked).then(setBlocked);
  };

  // Quote-estimator prefill.
  useEffect(() => {
    const onPrefill = (e: Event) => {
      const d = (e as CustomEvent<Prefill>).detail;
      setShootType(d.shootType);
      setMessage(d.message);
    };
    window.addEventListener("prefill-enquiry", onPrefill);
    return () => window.removeEventListener("prefill-enquiry", onPrefill);
  }, []);

  const dateTaken = Boolean(date && blocked?.has(date));
  const datePast = Boolean(date && date < today()); // only evaluated once the visitor picks a date
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [last, setLast] = useState<Partial<Enquiry>>({});

  async function onSubmit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const fd = new FormData(ev.currentTarget);
    if (fd.get("company")) return; // honeypot: bots fill hidden fields
    const e: Enquiry = {
      name: String(fd.get("name") ?? "").trim(),
      phone: String(fd.get("phone") ?? "").trim(),
      email: String(fd.get("email") ?? "").trim(),
      shootType,
      date,
      location: String(fd.get("location") ?? "").trim(),
      budget: String(fd.get("budget") ?? ""),
      message: message.trim().slice(0, 2000),
    };
    setLast(e);
    setStatus("sending");
    try {
      const how = await sendEnquiry(e);
      if (how === "whatsapp") window.open(whatsappLink(settings.phone, enquiryText(e)), "_blank", "noopener");
      setStatus("sent");
      track(EVENTS.enquirySent, { shootType: e.shootType, via: how });
    } catch {
      setStatus("error");
    }
  }

  return (
    <section id="enquire" className="relative overflow-hidden px-4 py-32 md:px-8 md:py-48">
      <div className="mx-auto grid max-w-[1400px] gap-16 md:grid-cols-12 md:gap-6">
        <div className="md:col-span-5" data-reveal>
          <span className="label">09 — Frame 36 of 36</span>
          <h2 className="rack mt-6 font-display text-[clamp(48px,7.5vw,128px)] font-light leading-[0.88]">
            Tell me about <em>your day.</em>
          </h2>
          <p className="rise mt-8 max-w-sm leading-relaxed text-paper/70">
            A few details help me reply with something useful. I answer every enquiry within a day, usually sooner.
          </p>
          <div className="rise mt-10 flex flex-wrap gap-3" style={{ ["--d" as string]: "150ms" }}>
            <a
              href={whatsappLink(settings.phone, enquiryText({}))}
              onClick={() => track(EVENTS.whatsapp, { from: "enquire" })}
              target="_blank"
              rel="noopener"
              className="label flex items-center gap-2 rounded-full bg-paper px-5 py-3 !text-ink transition-transform hover:-translate-y-0.5"
            >
              WhatsApp me
            </a>
            <a href={`mailto:${settings.email}`} className="label rounded-full border border-line px-5 py-3 !text-paper hover:border-paper/50">
              {settings.email}
            </a>
          </div>
        </div>

        <div className="md:col-span-6 md:col-start-7">
          {status === "sent" ? (
            <div className="flex h-full flex-col justify-center border-l border-accent pl-6 md:pl-10" role="status">
              <span className="label">Received</span>
              <p className="mt-4 font-display text-4xl font-light leading-tight md:text-5xl">
                Thank you{last.name ? `, ${last.name.split(" ")[0]}` : ""}. I&apos;ll write back within a day.
              </p>
              <p className="mt-6 text-paper/70">
                Can&apos;t wait? Message me on{" "}
                <a className="text-accent underline underline-offset-4" href={whatsappLink(settings.phone, enquiryText(last))} target="_blank" rel="noopener" onClick={() => track(EVENTS.whatsapp, { from: "thank-you" })}>
                  WhatsApp
                </a>
                .
              </p>
            </div>
          ) : (
            <form onSubmit={onSubmit} onFocus={loadAvailability} onPointerDown={loadAvailability} className="space-y-8">
              <fieldset>
                <legend className="label mb-4">What are we making?</legend>
                <div className="flex flex-wrap gap-2">
                  {types.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setShootType(t)}
                      aria-pressed={shootType === t}
                      className={`rounded-full border px-4 py-2 text-sm transition-colors ${
                        shootType === t ? "border-accent bg-accent text-ink" : "border-line text-paper/80 hover:border-paper/40"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="grid gap-8 md:grid-cols-2">
                <label className="block">
                  <span className="label">Your name *</span>
                  <input name="name" required autoComplete="name" className={field} placeholder="Anika Rao" />
                </label>
                <label className="block">
                  <span className="label">Phone / WhatsApp *</span>
                  <input name="phone" required type="tel" autoComplete="tel" inputMode="tel" className={field} placeholder="+91" />
                </label>
                <label className="block">
                  <span className="label">Email</span>
                  <input name="email" type="email" autoComplete="email" className={field} placeholder="you@example.com" />
                </label>
                <label className="block">
                  <span className="label">Date</span>
                  <input name="date" type="date" value={date} onChange={(e) => {
                      setDate(e.target.value);
                      if (blocked?.has(e.target.value)) track(EVENTS.dateBooked);
                    }} className={`${field} [color-scheme:dark]`} />
                  {datePast ? (
                    <span className="mt-2 block text-xs text-grease" role="status">
                      That date has already passed. Double-check it?
                    </span>
                  ) : date && blocked && (
                    <span className={`mt-2 block text-xs ${dateTaken ? "text-grease" : "text-accent"}`} role="status">
                      {dateTaken ? "That date is already booked. Send it anyway and I'll suggest options." : "Good news: that date is open."}
                    </span>
                  )}
                </label>
                <label className="block">
                  <span className="label">Location</span>
                  <input name="location" className={field} placeholder="City or venue" />
                </label>
                <label className="block">
                  <span className="label">Budget</span>
                  <select name="budget" defaultValue="" className={`${field} appearance-none`}>
                    <option value="" disabled>
                      Choose a range
                    </option>
                    {BUDGETS.map((b) => (
                      <option key={b} value={b} className="bg-ink">
                        {b}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="block">
                <span className="label">Tell me a little about it</span>
                <textarea name="message" rows={3} maxLength={2000} value={message} onChange={(e) => setMessage(e.target.value)} className={`${field} resize-none`} placeholder="Who, where, what matters most to you…" />
              </label>

              <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

              <div className="flex flex-wrap items-center justify-between gap-6 pt-2">
                <label className="flex max-w-xs items-start gap-3 text-xs leading-relaxed text-smoke">
                  <input type="checkbox" required className="mt-0.5 accent-[var(--accent)]" />
                  I agree to be contacted about this enquiry. Details are used for nothing else.
                </label>
                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="group flex items-center gap-4 rounded-full bg-accent px-8 py-4 font-medium text-ink transition-transform hover:-translate-y-0.5 disabled:opacity-60"
                >
                  {status === "sending" ? "Sending…" : "Send enquiry"}
                  <span className="transition-transform group-hover:translate-x-1">→</span>
                </button>
              </div>
              {status === "error" && (
                <p className="text-sm text-grease" role="alert">
                  That didn&apos;t go through. Please try again or message me on WhatsApp.
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
