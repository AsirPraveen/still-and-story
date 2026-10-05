import type { Settings } from "@/content/types";
import Link from "next/link";
import { getContent } from "@/lib/content";
import Img from "./Img";
import LightNote from "./LightNote";
import { T } from "@/components/T";

export default async function Footer({ settings }: { settings: Settings }) {
  const { cities, posts } = await getContent();
  const year = new Date().getFullYear();
  const instagram = settings.instagramPhotos ?? [];
  return (
    <footer className="border-t border-line px-4 pb-24 pt-20 md:px-8 md:pb-10">
      <div className="mx-auto max-w-[1400px]">
        <div className="flex items-end justify-between gap-6">
          <span className="label"><T k="foot.follow" /></span>
          <a href={`https://instagram.com/${settings.instagram}`} target="_blank" rel="noopener" className="label !text-paper hover:text-accent">
            @{settings.instagram} →
          </a>
        </div>
        <ul className="mt-6 grid grid-cols-3 gap-2 md:grid-cols-6">
          {instagram.map((p, i) => (
            <li key={p.src + i} className="group aspect-square overflow-hidden">
              <a href={`https://instagram.com/${settings.instagram}`} target="_blank" rel="noopener" aria-label={`Instagram post ${i + 1}`}>
                <Img photo={p} sizes="(min-width:768px) 16vw, 33vw" max={800} className="h-full w-full object-cover opacity-80 transition duration-700 group-hover:scale-105 group-hover:opacity-100" />
              </a>
            </li>
          ))}
        </ul>

        <p className="mt-24 font-display text-[clamp(64px,15vw,240px)] font-light leading-[0.8] tracking-[-0.04em]">
          {settings.name.includes("&") ? (
            <>
              {settings.name.split("&")[0]}
              <em className="text-accent">&amp;</em>
              {settings.name.split("&")[1]}
            </>
          ) : (
            settings.name
          )}
        </p>

        <div className="mt-12 grid gap-8 border-t border-line pt-8 md:grid-cols-4">
          <div className="space-y-2">
            <span className="label"><T k="foot.studio" /></span>
            <p className="text-paper/80"><T k="foot.based" vars={{ city: settings.city }} /></p>
            {cities.length > 0 && (
              <p className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-smoke">
                {cities.map((c) => (
                  <Link key={c.slug} href={`/photography/${c.slug}/`} className="hover:text-paper">
                    {c.city}
                  </Link>
                ))}
                {posts.length > 0 && (
                  <Link href="/journal/" className="hover:text-paper">
                    Journal
                  </Link>
                )}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <span className="label"><T k="foot.hello" /></span>
            <p>
              <a href={`mailto:${settings.email}`} className="text-paper/80 hover:text-paper">
                {settings.email}
              </a>
            </p>
          </div>
          <div className="space-y-2">
            <span className="label"><T k="foot.elsewhere" /></span>
            <p className="flex gap-4 text-paper/80">
              <a href={`https://instagram.com/${settings.instagram}`} target="_blank" rel="noopener" className="hover:text-paper">
                Instagram
              </a>
              {settings.youtube && (
                <a href={settings.youtube} target="_blank" rel="noopener" className="hover:text-paper">
                  YouTube
                </a>
              )}
            </p>
          </div>
          <div className="md:text-right">
            <LightNote />
          </div>
        </div>

        <div className="mt-12 flex flex-wrap justify-between gap-4 text-xs text-smoke">
          <span>
            © {year} {settings.name}. All photographs belong to {settings.photographer}.
          </span>
          <span>Site by you</span>
        </div>
      </div>
    </footer>
  );
}
