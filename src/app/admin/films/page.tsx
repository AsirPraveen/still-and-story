"use client";

import type { Photo } from "@/content/types";
import CollectionEditor from "@/components/admin/CollectionEditor";

export default function FilmsAdmin() {
  return (
    <CollectionEditor
      collection="films"
      title="Films"
      sub="Upload the film to YouTube (unlisted is fine), then paste its link or ID here."
      folder="films"
      fields={[
        { key: "title", label: "Title", kind: "text", placeholder: "Anika + Rohan" },
        { key: "kind", label: "Type", kind: "text", placeholder: "Wedding film" },
        { key: "duration", label: "Length", kind: "text", placeholder: "04:12" },
        { key: "youtubeId", label: "YouTube link or ID", kind: "text", hint: "e.g. https://youtu.be/aqz-KE-bpKQ — the ID is saved automatically", placeholder: "https://youtu.be/…" },
        { key: "poster", label: "Poster frame (wide still)", kind: "photo" },
      ]}
      blank={() => ({ title: "", kind: "Wedding film", duration: "", youtubeId: "", poster: undefined })}
      summary={(r) => `${r.title} · ${r.kind}`}
      thumb={(r) => r.poster as Photo | undefined}
    />
  );
}
