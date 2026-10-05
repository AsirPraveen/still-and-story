import type { ReactNode } from "react";
import type { Photo } from "@/content/types";
import Img from "./Img";

// Renders the admin's plain-text format as real HTML elements (no raw HTML is ever injected):
//   blank line = new paragraph · "## " / "### " headings · "> " quote · "[photo 2]" photo embed
//   inline: **bold** and [link text](https://…)

function inline(text: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\*\*(.+?)\*\*|\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]*)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1]) out.push(<strong key={`${keyBase}-b${i++}`} className="font-medium text-paper">{m[1]}</strong>);
    else
      out.push(
        <a key={`${keyBase}-a${i++}`} href={m[3]} className="text-accent underline underline-offset-4" {...(m[3].startsWith("http") ? { target: "_blank", rel: "noopener" } : {})}>
          {m[2]}
        </a>,
      );
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export default function Prose({ body, photos = [] }: { body: string; photos?: Photo[] }) {
  const blocks = body.replace(/\r\n/g, "\n").split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  return (
    <div className="space-y-6 text-lg leading-relaxed text-paper/80">
      {blocks.map((b, i) => {
        const key = `b${i}`;
        const photo = b.match(/^\[photo\s+(\d+)\]$/i);
        if (photo) {
          const p = photos[Number(photo[1]) - 1];
          if (!p) return null;
          return (
            <figure key={key} data-reveal className="!my-12 md:-mx-24">
              <div className="develop overflow-hidden bg-ink-2" style={{ aspectRatio: `${p.width} / ${p.height}` }}>
                <Img photo={p} sizes="(min-width:1024px) 900px, 100vw" className="h-full w-full object-cover" />
              </div>
              {p.alt && <figcaption className="label mt-3">{p.alt}</figcaption>}
            </figure>
          );
        }
        if (b.startsWith("### ")) return <h3 key={key} className="!mt-10 font-display text-2xl font-light text-paper">{inline(b.slice(4), key)}</h3>;
        if (b.startsWith("## ")) {
          // A heading followed directly by text on the next line: split into heading + paragraph.
          const [head, ...rest] = b.slice(3).split("\n");
          return (
            <div key={key} className="!mt-12 space-y-6">
              <h2 className="font-display text-3xl font-light text-paper md:text-4xl">{inline(head, key)}</h2>
              {rest.length > 0 && <p>{inline(rest.join(" "), `${key}p`)}</p>}
            </div>
          );
        }
        if (b.startsWith("> "))
          return (
            <blockquote key={key} className="!my-10 border-l-2 border-accent pl-6 font-display text-2xl font-light italic leading-snug text-paper md:text-3xl">
              {inline(b.replace(/^>\s?/gm, ""), key)}
            </blockquote>
          );
        return <p key={key}>{inline(b.replace(/\n/g, " "), key)}</p>;
      })}
    </div>
  );
}
