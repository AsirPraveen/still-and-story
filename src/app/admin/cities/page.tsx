"use client";

import type { Photo } from "@/content/types";
import CollectionEditor from "@/components/admin/CollectionEditor";

export default function CitiesAdmin() {
  return (
    <CollectionEditor
      collection="cities"
      title="City pages"
      sub="Landing pages for searches like “wedding photographer in Chennai”. One per city you want to be found in; each lists your albums from there."
      folder="cities"
      slugKey="slug"
      titleKey="headline"
      view={(r) => `/photography/${r.id}/`}
      fields={[
        { key: "city", label: "City", kind: "text", placeholder: "Chennai" },
        { key: "headline", label: "Page heading", kind: "text", placeholder: "Wedding photographer in Chennai", hint: "Say it the way people search for it" },
        { key: "slug", label: "Page link (optional)", kind: "text", hint: "Made from the heading if empty: wedding-photographer-in-chennai" },
        { key: "intro", label: "Introduction", kind: "area", hint: "One or two sentences; also used as the Google description" },
        { key: "body", label: "More about working there", kind: "longtext", hint: 'Venues you know, how you travel, what couples ask. Blank line = paragraph · "## " heading' },
        { key: "match", label: "Show albums from", kind: "text", placeholder: "Chennai, ECR, Mahabalipuram", hint: "Comma-separated places; albums whose place contains any of these appear on the page" },
        { key: "cover", label: "Cover photo (optional)", kind: "photo", hint: "Defaults to the first matching album" },
        { key: "published", label: "Visible on the website", kind: "toggle" },
      ]}
      blank={() => ({ city: "", headline: "", slug: "", intro: "", body: "", match: "", cover: null, published: true })}
      summary={(r) => `${r.headline || r.city}${r.published === false ? " (hidden)" : ""}`}
      thumb={(r) => (r.cover as Photo | null) ?? undefined}
    />
  );
}
