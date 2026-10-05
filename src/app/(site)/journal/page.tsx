import Link from "next/link";
import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import Img from "@/components/Img";
import Footer from "@/components/Footer";

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getContent();
  return {
    title: "Journal",
    description: `Wedding stories, planning notes and behind-the-scenes from ${settings.photographer}, ${settings.city}.`,
  };
}

const fmt = (d: string) => new Date(`${d}T00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

export default async function JournalIndex() {
  const { posts, settings } = await getContent();
  const [lead, ...rest] = posts;
  return (
    <>
      <section className="px-4 pb-16 pt-36 md:px-8 md:pt-48">
        <div className="mx-auto max-w-[1400px]" data-reveal>
          <span className="label">Journal</span>
          <h1 className="rack mt-6 font-display text-[clamp(56px,10vw,160px)] font-light leading-[0.85]">
            Notes from <em>the field</em>
          </h1>
          <p className="rise mt-8 max-w-xl text-lg text-paper/70">Wedding stories, planning advice and what I&apos;ve learned about light, one shoot at a time.</p>
        </div>
      </section>

      {!lead ? (
        <p className="px-4 pb-32 text-smoke md:px-8">First stories coming soon.</p>
      ) : (
        <section className="px-4 pb-32 md:px-8">
          <div className="mx-auto max-w-[1400px] space-y-20">
            <Link href={`/journal/${lead.slug}/`} className="group grid gap-8 md:grid-cols-12" data-reveal>
              <div className="overflow-hidden md:col-span-8">
                <div className="develop aspect-[3/2]">
                  <Img photo={lead.cover} sizes="(min-width:768px) 66vw, 100vw" className="h-full w-full object-cover transition-transform duration-[1400ms] ease-expo group-hover:scale-[1.03]" />
                </div>
              </div>
              <div className="md:col-span-4 md:self-end">
                <span className="label">{fmt(lead.date)}{lead.city ? ` · ${lead.city}` : ""}</span>
                <h2 className="mt-4 font-display text-3xl font-light leading-tight md:text-4xl">{lead.title}</h2>
                <p className="mt-4 text-paper/70">{lead.excerpt}</p>
                <span className="label mt-6 inline-block !text-paper">Read the story →</span>
              </div>
            </Link>

            {rest.length > 0 && (
              <ul className="grid gap-x-6 gap-y-16 md:grid-cols-3">
                {rest.map((p) => (
                  <li key={p.slug} data-reveal className="rise">
                    <Link href={`/journal/${p.slug}/`} className="group block">
                      <div className="aspect-[4/3] overflow-hidden bg-ink-2">
                        <Img photo={p.cover} sizes="(min-width:768px) 33vw, 100vw" max={1200} className="h-full w-full object-cover transition-transform duration-[1400ms] ease-expo group-hover:scale-[1.04]" />
                      </div>
                      <span className="label mt-4 block">{fmt(p.date)}{p.city ? ` · ${p.city}` : ""}</span>
                      <h2 className="mt-2 font-display text-2xl font-light leading-tight">{p.title}</h2>
                      <p className="mt-2 text-sm text-paper/70">{p.excerpt}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}
      <Footer settings={settings} />
    </>
  );
}
