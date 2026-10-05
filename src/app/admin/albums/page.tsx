"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CATEGORIES, type Album, type Category } from "@/content/types";
import { getOne, listCol, patchOne, removeOne, saveOne, saveOrder, slugify, type WithId } from "@/lib/admin-db";
import { imgUrl } from "@/lib/img";
import { Area, Button, Card, PageHeader, Select, Text, Toggle, useSaver, useToast } from "@/components/admin/ui";
import { PhotoField, PhotoGrid } from "@/components/admin/PhotoPicker";

const blank = (): Album => ({
  slug: "",
  title: "",
  subtitle: "",
  category: "Weddings",
  place: "",
  date: "",
  intro: "",
  photos: [],
  cover: { src: "", width: 3, height: 2, alt: "" },
  featured: false,
  published: false,
  beforeAfter: null,
});

function AlbumList() {
  const [rows, setRows] = useState<WithId<Album>[] | null>(null);
  const { run } = useSaver();
  useEffect(() => {
    listCol<Album>("albums").then(setRows);
  }, []);

  const move = (i: number, d: number) => {
    if (!rows) return;
    const j = i + d;
    if (j < 0 || j >= rows.length) return;
    const next = [...rows];
    [next[i], next[j]] = [next[j], next[i]];
    setRows(next);
    run(() => saveOrder("albums", next.map((r) => r.id)), "Order saved");
  };
  const flip = (r: WithId<Album>, key: "published" | "featured") => {
    const v = !r[key];
    setRows((rs) => rs?.map((x) => (x.id === r.id ? { ...x, [key]: v } : x)) ?? null);
    run(() => patchOne("albums", r.id, { [key]: v }));
  };

  return (
    <>
      <PageHeader
        title="Albums"
        sub="Each album is a story page on the site. Featured albums appear on the homepage."
        actions={<Link href="/admin/albums/?new=1" className="rounded-md bg-accent px-4 py-2.5 text-sm font-medium text-ink">+ New album</Link>}
      />
      {!rows ? (
        <p className="text-smoke">Loading…</p>
      ) : rows.length === 0 ? (
        <Card><p className="text-sm text-smoke">No albums yet.</p></Card>
      ) : (
        <ul className="space-y-2">
          {rows.map((r, i) => (
            <li key={r.id} className="flex items-center gap-3 rounded-lg border border-line p-2 pr-4">
              <div className="flex flex-col">
                <button type="button" className="px-2 text-smoke hover:text-paper" onClick={() => move(i, -1)} aria-label="Move up">↑</button>
                <button type="button" className="px-2 text-smoke hover:text-paper" onClick={() => move(i, 1)} aria-label="Move down">↓</button>
              </div>
              <div className="h-14 w-20 shrink-0 overflow-hidden rounded bg-ink-2">
                {(r.cover?.src || r.photos?.[0]) && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={imgUrl(r.cover?.src ? r.cover : r.photos[0], 480)} alt="" className="h-full w-full object-cover" />
                )}
              </div>
              <Link href={`/admin/albums/?slug=${r.id}`} className="min-w-0 flex-1">
                <p className="truncate">{r.title || "Untitled"}</p>
                <p className="truncate text-xs text-smoke">{r.category} · {r.photos?.length ?? 0} photos · {r.place}</p>
              </Link>
              <div className="hidden gap-4 sm:flex">
                <Toggle checked={r.featured ?? false} onChange={() => flip(r, "featured")} label="Featured" />
                <Toggle checked={r.published !== false} onChange={() => flip(r, "published")} label="Visible" />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function AlbumEditor({ slug }: { slug: string | null }) {
  const router = useRouter();
  const toast = useToast();
  const { busy, run } = useSaver();
  const [a, setA] = useState<Album | null>(slug ? null : blank());
  const [slugTouched, setSlugTouched] = useState(Boolean(slug));

  useEffect(() => {
    if (slug) getOne<Album>("albums", slug).then((d) => setA(d ? { ...blank(), ...d, slug } : blank()));
  }, [slug]);

  if (!a) return <p className="text-smoke">Loading…</p>;
  const set = <K extends keyof Album>(k: K, v: Album[K]) => setA({ ...a, [k]: v });

  const save = async () => {
    const id = slugify(a.slug || a.title);
    if (!id) return toast("Give the album a title first", "error");
    if (!a.photos.length) return toast("Add at least one photo", "error");
    const cover = a.cover?.src ? a.cover : a.photos[0];
    const ok = await run(async () => {
      if (!slug || slug !== id) {
        const clash = await getOne<Album>("albums", id);
        if (clash) throw new Error(`An album with the link "${id}" already exists`);
      }
      await saveOne("albums", id, { ...a, slug: id, cover, order: a.order ?? Date.now() });
      if (slug && slug !== id) await removeOne("albums", slug);
    }, "Album saved — press Publish to update the live site");
    if (ok && slug !== id) router.replace(`/admin/albums/?slug=${id}`);
  };

  return (
    <>
      <PageHeader
        title={a.title || "New album"}
        sub={slug ? `Live at /work/${slug}/ after publishing` : "Fill in the story, add photos, then save."}
        actions={
          <>
            <Link href="/admin/albums/" className="rounded-md border border-line px-4 py-2.5 text-sm">← All albums</Link>
            <Button onClick={save} disabled={busy}>{busy ? "Saving…" : "Save album"}</Button>
          </>
        }
      />
      <div className="grid gap-6 xl:grid-cols-[1fr_1.4fr]">
        <div className="space-y-6">
          <Card title="The story">
            <Text label="Title" value={a.title} onChange={(v) => setA({ ...a, title: v, slug: slugTouched ? a.slug : slugify(v) })} placeholder="Anika + Rohan" />
            <Text label="Page link" value={a.slug} onChange={(v) => { setSlugTouched(true); set("slug", slugify(v)); }} hint={`yoursite.com/work/${a.slug || "…"}/`} />
            <Text label="One-line subtitle" value={a.subtitle} onChange={(v) => set("subtitle", v)} placeholder="A two-day wedding by the sea" />
            <div className="grid grid-cols-2 gap-4">
              <Select<Category> label="Category" value={a.category} onChange={(v) => set("category", v)} options={CATEGORIES} />
              <Text label="When" value={a.date} onChange={(v) => set("date", v)} placeholder="Dec 2026" />
            </div>
            <Text label="Place" value={a.place} onChange={(v) => set("place", v)} placeholder="Mahabalipuram" />
            <Area label="Introduction" value={a.intro} onChange={(v) => set("intro", v)} rows={4} />
          </Card>
          <Card title="Visibility">
            <Toggle checked={a.published !== false} onChange={(v) => set("published", v)} label="Visible on the website" />
            <Toggle checked={a.featured ?? false} onChange={(v) => set("featured", v)} label="Feature on the homepage" hint="Shown in Selected Work and the Stories strip" />
          </Card>
          <Card title="Before / after (optional)">
            <p className="text-xs text-smoke">Show off your editing: the same frame straight out of camera and finished.</p>
            <PhotoField label="Before" folder={`albums/${a.slug || "new"}`} value={a.beforeAfter?.before} onChange={(p) => set("beforeAfter", p ? { before: p, after: a.beforeAfter?.after ?? p } : null)} />
            <PhotoField label="After" folder={`albums/${a.slug || "new"}`} value={a.beforeAfter?.after} onChange={(p) => a.beforeAfter && p && set("beforeAfter", { ...a.beforeAfter, after: p })} />
          </Card>
          {slug && (
            <Button
              kind="danger"
              onClick={() => {
                if (!confirm(`Delete "${a.title}"? Photos stay in Cloudinary, but the page goes.`)) return;
                run(() => removeOne("albums", slug), "Album deleted").then((ok) => ok && router.replace("/admin/albums/"));
              }}
            >
              Delete album
            </Button>
          )}
        </div>
        <Card title="Photos">
          <PhotoGrid folder={`albums/${a.slug || "new"}`} photos={a.photos} onChange={(p) => set("photos", p)} coverSrc={a.cover?.src || a.photos[0]?.src} onCover={(p) => set("cover", p)} />
        </Card>
      </div>
    </>
  );
}

function Router() {
  const q = useSearchParams();
  const slug = q.get("slug");
  if (slug || q.get("new")) return <AlbumEditor key={slug ?? "new"} slug={slug} />;
  return <AlbumList />;
}

export default function AlbumsPage() {
  return (
    <Suspense fallback={<p className="text-smoke">Loading…</p>}>
      <Router />
    </Suspense>
  );
}
