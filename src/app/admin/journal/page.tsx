"use client";

import type { Photo } from "@/content/types";
import CollectionEditor from "@/components/admin/CollectionEditor";
import { today } from "@/lib/format";

const BODY_HELP = 'Blank line = new paragraph · "## " heading · "> " quote · [photo 2] places the 2nd photo below · **bold** · [link text](https://…)';

export default function JournalAdmin() {
  return (
    <CollectionEditor
      collection="posts"
      title="Journal"
      sub="Wedding stories and planning tips. Each post is a page Google can find: write for couples searching for what you do."
      folder="journal"
      slugKey="slug"
      view={(r) => `/journal/${r.id}/`}
      fields={[
        { key: "title", label: "Title", kind: "text", placeholder: "A wedding by the sea: Anika and Rohan in Mahabalipuram" },
        { key: "slug", label: "Page link (optional)", kind: "text", hint: "Made from the title if left empty, e.g. a-wedding-by-the-sea" },
        { key: "excerpt", label: "One-line summary", kind: "area", hint: "Shown on the journal page and in Google results" },
        { key: "date", label: "Date", kind: "date" },
        { key: "city", label: "City (optional)", kind: "text", placeholder: "Chennai" },
        { key: "cover", label: "Cover photo", kind: "photo" },
        { key: "body", label: "Story", kind: "longtext", hint: BODY_HELP },
        { key: "photos", label: "Photos used in the story", kind: "photos", hint: "Place them in the text with [photo 1], [photo 2]…" },
        { key: "published", label: "Visible on the website", kind: "toggle" },
      ]}
      blank={() => ({ title: "", slug: "", excerpt: "", date: today(), city: "", cover: undefined, body: "", photos: [], published: true })}
      summary={(r) => `${r.title}${r.published === false ? " (hidden)" : ""}`}
      thumb={(r) => r.cover as Photo | undefined}
    />
  );
}
