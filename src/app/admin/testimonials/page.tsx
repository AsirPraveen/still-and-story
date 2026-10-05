"use client";

import type { Photo } from "@/content/types";
import CollectionEditor from "@/components/admin/CollectionEditor";

export default function TestimonialsAdmin() {
  return (
    <CollectionEditor
      collection="testimonials"
      title="Testimonials"
      sub="Three to five strong ones beat twenty. Each shows with a photo from that shoot."
      folder="testimonials"
      fields={[
        { key: "quote", label: "What they said", kind: "area" },
        { key: "name", label: "Name", kind: "text", placeholder: "Anika & Rohan" },
        { key: "context", label: "Context", kind: "text", placeholder: "Wedding, Mahabalipuram" },
        { key: "photo", label: "Photo (portrait works best)", kind: "photo" },
      ]}
      blank={() => ({ quote: "", name: "", context: "", photo: undefined })}
      summary={(r) => `${r.name} — “${String(r.quote).slice(0, 60)}…”`}
      thumb={(r) => r.photo as Photo | undefined}
    />
  );
}
