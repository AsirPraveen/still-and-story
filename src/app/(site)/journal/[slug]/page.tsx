import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import { imgUrl } from "@/lib/img";
import { slugParams } from "@/lib/static-params";
import Img from "@/components/Img";
import Prose from "@/components/Prose";
import Footer from "@/components/Footer";

export async function generateStaticParams() {
  const { posts } = await getContent();
  return slugParams(posts.map((p) => p.slug));
}

export async function generateMetadata({ params }: PageProps<"/journal/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { posts } = await getContent();
  const p = posts.find((x) => x.slug === slug);
  if (!p) return {};
  return {
    title: p.title,
    description: p.excerpt,
    openGraph: { type: "article", publishedTime: p.date, images: [{ url: imgUrl(p.cover, 1200) }] },
  };
}

const fmt = (d: string) => new Date(`${d}T00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

export default async function PostPage({ params }: PageProps<"/journal/[slug]">) {
  const { slug } = await params;
  const { posts, settings } = await getContent();
  const i = posts.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const post = posts[i];
  const next = posts[(i + 1) % posts.length];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    image: imgUrl(post.cover, 1200),
    author: { "@type": "Person", name: settings.photographer },
    publisher: { "@type": "Organization", name: settings.name },
    mainEntityOfPage: `${settings.siteUrl.replace(/\/$/, "")}/journal/${post.slug}/`,
  };

  return (
    <>
      <article>
        <header className="px-4 pb-12 pt-36 md:px-8 md:pt-44">
          <div className="mx-auto max-w-3xl" data-reveal>
            <Link href="/journal/" className="label hover:!text-paper">← Journal</Link>
            <p className="label mt-10">{fmt(post.date)}{post.city ? ` · ${post.city}` : ""}</p>
            <h1 className="rack mt-4 font-display text-[clamp(40px,6vw,84px)] font-light leading-[0.95]">{post.title}</h1>
            <p className="rise mt-6 text-xl text-paper/70">{post.excerpt}</p>
          </div>
        </header>
        <div className="px-4 md:px-8">
          <div className="mx-auto max-w-[1400px] overflow-hidden" data-reveal>
            <div className="develop aspect-[2.39/1]">
              <Img photo={post.cover} priority className="h-full w-full object-cover" />
            </div>
          </div>
        </div>
        <div className="px-4 py-20 md:px-8">
          <div className="mx-auto max-w-2xl">
            <Prose body={post.body} photos={post.photos} />
          </div>
        </div>
      </article>

      <section className="border-t border-line px-4 py-24 md:px-8">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-10 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="label">Planning something similar?</span>
            <p className="mt-4 font-display text-4xl font-light md:text-6xl">
              Let&apos;s talk about <em>your day.</em>
            </p>
            <Link href="/#enquire" className="mt-8 inline-flex rounded-full bg-accent px-7 py-3.5 font-medium text-ink">Book a date →</Link>
          </div>
          {posts.length > 1 && (
            <Link href={`/journal/${next.slug}/`} className="group block w-full max-w-md">
              <span className="label">Next story</span>
              <div className="mt-3 aspect-[2.39/1] overflow-hidden">
                <Img photo={next.cover} sizes="28rem" max={1200} className="h-full w-full object-cover transition-transform duration-[1400ms] ease-expo group-hover:scale-105" />
              </div>
              <p className="mt-3 font-display text-2xl font-light">{next.title} →</p>
            </Link>
          )}
        </div>
      </section>
      <Footer settings={settings} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
