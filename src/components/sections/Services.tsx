import type { Service } from "@/content/types";
import { inr } from "@/lib/format";
import QuoteEstimator from "@/components/QuoteEstimator";
import { T, TH } from "@/components/T";

export default function Services({ services }: { services: Service[] }) {
  return (
    <section id="services" className="border-t border-line px-4 py-32 md:px-8 md:py-48">
      <div className="mx-auto max-w-[1400px]">
        <div className="mb-14 flex items-end justify-between gap-6 md:mb-20" data-reveal>
          <h2 className="rack font-display text-[clamp(44px,7vw,112px)] font-light leading-[0.9]">
            <TH k="services.title" />
          </h2>
          <span className="label hidden md:block"><T k="services.label" /></span>
        </div>

        <ol className="grid gap-px overflow-hidden rounded-sm bg-line md:grid-cols-3">
          {services.map((s, i) => (
            <li
              key={s.name}
              data-reveal
              className="rise group flex flex-col bg-ink p-6 transition-colors duration-500 hover:bg-ink-2 md:p-10"
              style={{ ["--d" as string]: `${i * 120}ms` }}
            >
              <span className="label">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-10 font-display text-3xl font-light tracking-tight md:text-4xl">{s.name}</h3>
              <p className="mt-3 text-paper/70">{s.blurb}</p>
              <ul className="mt-8 space-y-3 border-t border-line pt-6 text-sm text-paper/80">
                {s.includes.map((x) => (
                  <li key={x} className="flex gap-3">
                    <span className="mt-2 h-px w-3 shrink-0 bg-accent" />
                    {x}
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex items-end justify-between pt-12">
                <div>
                  <span className="label"><T k="services.from" /></span>
                  <p className="font-display text-3xl font-light">{inr(s.basePrice)}</p>
                </div>
                <a href="#enquire" className="label !text-paper underline-offset-4 group-hover:underline">
                  <T k="services.enquire" />
                </a>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-8 text-center text-sm text-smoke"><T k="services.custom" /></p>
        <QuoteEstimator services={services} />
      </div>
    </section>
  );
}
