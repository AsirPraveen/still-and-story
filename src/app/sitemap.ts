import type { MetadataRoute } from "next";
import { getContent } from "@/lib/content";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { settings, albums, posts, cities } = await getContent();
  const base = settings.siteUrl.replace(/\/$/, "");
  return [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    ...albums.map((a) => ({
      url: `${base}/work/${a.slug}/`,
      changeFrequency: "monthly" as const,
      priority: a.featured ? 0.8 : 0.6,
    })),
    ...cities.map((c) => ({ url: `${base}/photography/${c.slug}/`, changeFrequency: "monthly" as const, priority: 0.9 })),
    ...(posts.length ? [{ url: `${base}/journal/`, changeFrequency: "weekly" as const, priority: 0.7 }] : []),
    ...posts.map((p) => ({ url: `${base}/journal/${p.slug}/`, lastModified: p.date, changeFrequency: "yearly" as const, priority: 0.6 })),
  ];
}
