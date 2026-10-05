import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import BeforeAfter from "@/components/BeforeAfter";
import Img from "@/components/Img";
import { imgUrl } from "@/lib/img";
import { slugParams } from "@/lib/static-params";
import Gallery from "@/components/Gallery";
import Footer from "@/components/Footer";

export async function generateStaticParams() {
  const { albums } = await getContent();
  return slugParams(albums.map((a) => a.slug));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { albums } = await getContent();
  const a = albums.find((x) => x.slug === slug);
  if (!a) return {};
  return {
    title: `${a.title} — ${a.category} in ${a.place}`,
    description: a.intro,
    openGraph: { images: [{ url: imgUrl(a.cover, 1200), width: 1200, height: Math.round((1200 * a.cover.height) / a.cover.width) }] },
  };
}

export default async function AlbumPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const { albums, settings } = await getContent();
  const i = albums.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const album = albums[i];
  const next = albums[(i + 1) % albums.length];

  return (
    <>
      <section className="relative h-[88svh] min-h-[520px] overflow-hidden">
        <div className="absolute inset-0">
          <Img photo={album.cover} priority className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-ink/50 via-transparent to-ink" />
        </div>
        <div className="relative z-10 flex h-full flex-col justify-end px-4 pb-10 md:px-8" data-reveal>
          <Link href="/#contact-sheet" className="label mb-auto mt-24 !text-paper/80 hover:!text-paper">
            ← All stories
          </Link>
          <span className="label rise !text-paper/80">
            {album.category} · {album.place} · {album.date}
          </span>
          <h1 className="rack mt-4 font-display text-[clamp(56px,11vw,180px)] font-light leading-[0.85]">{album.title}</h1>
        </div>
      </section>

      <section className="px-4 py-20 md:px-8 md:py-32">
        <div className="mx-auto grid max-w-[1400px] gap-8 md:grid-cols-12">
          <span className="label md:col-span-3">{album.photos.length} frames</span>
          <div className="md:col-span-8" data-reveal>
            <p className="rise font-display text-[clamp(24px,2.6vw,40px)] font-light leading-[1.2]">{album.subtitle}.</p>
            <p className="rise mt-6 max-w-2xl text-lg leading-relaxed text-paper/75" style={{ ["--d" as string]: "120ms" }}>
              {album.intro}
            </p>
          </div>
        </div>
      </section>

      <section className="px-4 pb-32 md:px-8">
        <div className="mx-auto max-w-[1400px]">
          <Gallery album={album} />
        </div>
      </section>

      {album.beforeAfter && (
        <section className="px-4 pb-32 md:px-8">
          <div className="mx-auto max-w-[1400px]">
            <BeforeAfter before={album.beforeAfter.before} after={album.beforeAfter.after} />
          </div>
        </section>
      )}

      <section className="border-t border-line px-4 py-24 md:px-8">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-10 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="label">Loved this story?</span>
            <p className="mt-4 font-display text-4xl font-light md:text-6xl">
              Let&apos;s make <em>yours.</em>
            </p>
            <Link href="/#enquire" className="mt-8 inline-flex rounded-full bg-accent px-7 py-3.5 font-medium text-ink">
              Book a date →
            </Link>
          </div>
          <Link href={`/work/${next.slug}/`} className="group block w-full max-w-md">
            <span className="label">Next story</span>
            <div className="mt-3 aspect-[2.39/1] overflow-hidden">
              <Img photo={next.cover} sizes="(min-width:768px) 28rem, 100vw" max={1200} className="h-full w-full object-cover transition-transform duration-[1400ms] ease-expo group-hover:scale-105" />
            </div>
            <p className="mt-3 font-display text-2xl font-light">{next.title} →</p>
          </Link>
        </div>
      </section>

      <Footer settings={settings} />
    </>
  );
}
