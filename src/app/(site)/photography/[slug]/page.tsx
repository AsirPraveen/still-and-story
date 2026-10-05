import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { Album, CityPage } from "@/content/types";
import { getContent } from "@/lib/content";
import { imgUrl } from "@/lib/img";
import { inr } from "@/lib/format";
import { slugParams } from "@/lib/static-params";
import Img from "@/components/Img";
import Prose from "@/components/Prose";
import Footer from "@/components/Footer";

// Local SEO landing pages: "Wedding photographer in <city>", with the work shot there.

export async function generateStaticParams() {
  const { cities } = await getContent();
  return slugParams(cities.map((c) => c.slug));
}

function matching(city: CityPage, albums: Album[]): Album[] {
  const words = city.match
    .split(",")
    .map((w) => w.trim().toLowerCase())
    .filter(Boolean);
  if (!words.length) words.push(city.city.toLowerCase());
  return albums.filter((a) => words.some((w) => `${a.place} ${a.title}`.toLowerCase().includes(w)));
}

export async function generateMetadata({ params }: PageProps<"/photography/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { cities, albums, settings } = await getContent();
  const c = cities.find((x) => x.slug === slug);
  if (!c) return {};
  const cover = c.cover?.src ? c.cover : matching(c, albums)[0]?.cover;
  return {
    title: `${c.headline} — ${settings.photographer}`,
    description: c.intro,
    openGraph: cover ? { images: [{ url: imgUrl(cover, 1200) }] } : undefined,
  };
}

export default async function CityLanding({ params }: PageProps<"/photography/[slug]">) {
  const { slug } = await params;
  const { cities, albums, testimonials, services, settings } = await getContent();
  const city = cities.find((x) => x.slug === slug);
  if (!city) notFound();
  const local = matching(city, albums);
  const work = (local.length ? local : albums.filter((a) => a.featured)).slice(0, 6);
  const cover = city.cover?.src ? city.cover : work[0]?.cover;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: `${settings.name} — ${city.headline}`,
    description: city.intro,
    url: `${settings.siteUrl.replace(/\/$/, "")}/photography/${city.slug}/`,
    areaServed: { "@type": "City", name: city.city },
    telephone: `+${settings.phone}`,
    email: settings.email,
    image: cover ? imgUrl(cover, 1200) : undefined,
  };

  return (
    <>
      <section className="relative min-h-[80svh] overflow-hidden">
        {cover && (
          <div className="absolute inset-0">
            <Img photo={cover} priority className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-b from-ink/60 via-ink/30 to-ink" />
          </div>
        )}
        <div className="relative z-10 flex min-h-[80svh] flex-col justify-end px-4 pb-14 pt-36 md:px-8" data-reveal>
          <div className="mx-auto w-full max-w-[1400px]">
            <span className="label rise !text-paper/80">{settings.name} · {city.city}</span>
            <h1 className="rack mt-4 max-w-5xl font-display text-[clamp(48px,8vw,128px)] font-light leading-[0.9]">{city.headline}</h1>
            <p className="rise mt-6 max-w-2xl text-lg text-paper/80">{city.intro}</p>
            <Link href="/#enquire" className="rise mt-8 inline-flex rounded-full bg-accent px-7 py-3.5 font-medium text-ink">Check my date →</Link>
          </div>
        </div>
      </section>

      {city.body && (
        <section className="px-4 py-20 md:px-8">
          <div className="mx-auto max-w-2xl">
            <Prose body={city.body} />
          </div>
        </section>
      )}

      {work.length > 0 && (
        <section className="px-4 pb-24 md:px-8">
          <div className="mx-auto max-w-[1400px]">
            <h2 className="mb-10 font-display text-4xl font-light md:text-6xl">
              {local.length ? <>Stories from <em>{city.city}</em></> : <>Recent <em>stories</em></>}
            </h2>
            <ul className="grid gap-6 md:grid-cols-3">
              {work.map((a) => (
                <li key={a.slug} data-reveal className="rise">
                  <Link href={`/work/${a.slug}/`} className="group block">
                    <div className="aspect-[4/3] overflow-hidden bg-ink-2">
                      <Img photo={a.cover} sizes="(min-width:768px) 33vw, 100vw" max={1200} className="h-full w-full object-cover transition-transform duration-[1400ms] ease-expo group-hover:scale-[1.04]" />
                    </div>
                    <h3 className="mt-4 font-display text-2xl font-light">{a.title}</h3>
                    <p className="label mt-1">{a.place} · {a.date}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {testimonials.length > 0 && (
        <section className="border-t border-line px-4 py-20 md:px-8">
          <div className="mx-auto grid max-w-[1400px] gap-10 md:grid-cols-2">
            {testimonials.slice(0, 2).map((t) => (
              <figure key={t.name}>
                <blockquote className="font-display text-2xl font-light leading-snug md:text-3xl">“{t.quote}”</blockquote>
                <figcaption className="label mt-4">{t.name} · {t.context}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {services.length > 0 && (
        <section className="border-t border-line px-4 py-20 md:px-8">
          <div className="mx-auto max-w-[1400px]">
            <h2 className="mb-8 font-display text-3xl font-light md:text-5xl">Packages in {city.city}</h2>
            <ul className="grid gap-px overflow-hidden rounded-sm bg-line md:grid-cols-3">
              {services.map((s) => (
                <li key={s.name} className="bg-ink p-6">
                  <h3 className="font-display text-2xl font-light">{s.name}</h3>
                  <p className="mt-2 text-sm text-paper/70">{s.blurb}</p>
                  <p className="label mt-6">From</p>
                  <p className="font-display text-2xl font-light">{inr(s.basePrice)}</p>
                </li>
              ))}
            </ul>
            <Link href="/#enquire" className="mt-10 inline-flex rounded-full bg-accent px-7 py-3.5 font-medium text-ink">Get a quote for {city.city} →</Link>
          </div>
        </section>
      )}

      <Footer settings={settings} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
