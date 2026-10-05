import type { MetadataRoute } from "next";
import { getContent } from "@/lib/content";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { settings, albums } = await getContent();
  const base = settings.siteUrl.replace(/\/$/, "");
  return [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    ...albums.map((a) => ({
      url: `${base}/work/${a.slug}/`,
      changeFrequency: "monthly" as const,
      priority: a.featured ? 0.8 : 0.6,
    })),
  ];
}
