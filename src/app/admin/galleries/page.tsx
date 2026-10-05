"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { ClientGallery } from "@/content/types";
import { getOne, listCol, removeOne, saveOne, secretToken, type WithId } from "@/lib/admin-db";
import { serverTimestamp } from "firebase/firestore";
import { Button, Card, PageHeader, Text, Toggle, useSaver, useToast } from "@/components/admin/ui";
import { PhotoGrid } from "@/components/admin/PhotoPicker";

const linkFor = (id: string) => `${typeof window !== "undefined" ? window.location.origin : ""}/gallery/?id=${id}`;

function GalleryList() {
  const [rows, setRows] = useState<WithId<ClientGallery>[] | null>(null);
  useEffect(() => {
    listCol<ClientGallery>("galleries").then((r) => setRows(r.sort((a, b) => (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0))));
  }, []);
  return (
    <>
      <PageHeader
        title="Client galleries"
        sub="Private galleries for delivering photos. Clients open a secret link, pick favourites and download."
        actions={<Link href="/admin/galleries/?new=1" className="rounded-md bg-accent px-4 py-2.5 text-sm font-medium text-ink">+ New gallery</Link>}
      />
      {!rows ? (
        <p className="text-smoke">Loading…</p>
      ) : rows.length === 0 ? (
        <Card><p className="text-sm text-smoke">No client galleries yet.</p></Card>
      ) : (
        <ul className="space-y-2">
          {rows.map((g) => (
            <li key={g.id}>
              <Link href={`/admin/galleries/?id=${g.id}`} className="flex items-center justify-between gap-4 rounded-lg border border-line p-4 hover:border-paper/30">
                <span className="min-w-0">
                  <span className="block truncate">{g.title}</span>
                  <span className="block truncate text-xs text-smoke">For {g.clientName} · {g.photos.length} photos{g.expiresAt ? ` · until ${g.expiresAt}` : ""}</span>
                </span>
                <span className="shrink-0 rounded-full bg-grease/20 px-3 py-1 text-xs text-paper">♥ {g.favourites?.length ?? 0}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function GalleryEditor({ id }: { id: string | null }) {
  const router = useRouter();
  const toast = useToast();
  const { busy, run } = useSaver();
  const [g, setG] = useState<ClientGallery | null>(id ? null : { id: secretToken(), title: "", clientName: "", photos: [], favourites: [], expiresAt: "", allowDownload: true });

  useEffect(() => {
    if (id) getOne<ClientGallery>("galleries", id).then((d) => d && setG({ ...d, favourites: d.favourites ?? [], id }));
  }, [id]);

  if (!g) return <p className="text-smoke">Loading…</p>;
  const set = <K extends keyof ClientGallery>(k: K, v: ClientGallery[K]) => setG({ ...g, [k]: v });
  const link = linkFor(g.id);

  const save = async () => {
    if (!g.title || !g.clientName) return toast("Add a title and the client's name", "error");
    const ok = await run(() => saveOne("galleries", g.id, { ...g, createdAt: g.createdAt ?? serverTimestamp() }), "Gallery saved — the link works now");
    if (ok && !id) router.replace(`/admin/galleries/?id=${g.id}`);
  };

  return (
    <>
      <PageHeader
        title={g.title || "New client gallery"}
        sub="Galleries are live as soon as you save — no publishing needed."
        actions={
          <>
            <Link href="/admin/galleries/" className="rounded-md border border-line px-4 py-2.5 text-sm">← All galleries</Link>
            <Button onClick={save} disabled={busy}>{busy ? "Saving…" : "Save gallery"}</Button>
          </>
        }
      />
      <div className="grid gap-6 xl:grid-cols-[1fr_1.6fr]">
        <div className="space-y-6">
          <Card title="Details">
            <Text label="Gallery title" value={g.title} onChange={(v) => set("title", v)} placeholder="Anika + Rohan — Wedding" />
            <Text label="Client name" value={g.clientName} onChange={(v) => set("clientName", v)} placeholder="Anika" />
            <Text label="Available until" type="date" value={g.expiresAt} onChange={(v) => set("expiresAt", v)} hint="Leave empty to keep it open" />
            <Toggle checked={g.allowDownload} onChange={(v) => set("allowDownload", v)} label="Allow downloads" />
          </Card>
          {id && (
            <Card title="Share with the client">
              <p className="break-all rounded-md bg-ink p-3 font-mono text-xs">{link}</p>
              <div className="flex flex-wrap gap-2">
                <Button kind="ghost" onClick={() => navigator.clipboard.writeText(link).then(() => toast("Link copied"))}>Copy link</Button>
                <a
                  className="rounded-md border border-line px-4 py-2.5 text-sm"
                  target="_blank"
                  rel="noopener"
                  href={`https://wa.me/?text=${encodeURIComponent(`Hi ${g.clientName}! Your photos are ready ✨\n${link}\nTap ♥ on your favourites so I know which ones to put in the album.`)}`}
                >
                  Send on WhatsApp
                </a>
                <a className="rounded-md border border-line px-4 py-2.5 text-sm" href={link} target="_blank" rel="noopener">Preview ↗</a>
              </div>
              <p className="text-xs text-smoke">Anyone with this link can view the gallery, so share it only with the client.</p>
            </Card>
          )}
          {id && (
            <Card title={`Client favourites (${g.favourites.length})`}>
              <p className="text-sm text-smoke">{g.favourites.length ? "Marked ♥ in the grid. Handy for album selection." : "None yet. They appear here as soon as the client taps ♥."}</p>
            </Card>
          )}
          {id && (
            <Button
              kind="danger"
              onClick={() => {
                if (!confirm("Delete this gallery? The link will stop working.")) return;
                run(() => removeOne("galleries", g.id), "Gallery deleted").then((ok) => ok && router.replace("/admin/galleries/"));
              }}
            >
              Delete gallery
            </Button>
          )}
        </div>
        <Card title="Photos">
          <PhotoGrid folder={`galleries/${g.id}`} photos={g.photos} onChange={(p) => set("photos", p)} favourites={g.favourites} />
        </Card>
      </div>
    </>
  );
}

function Router() {
  const q = useSearchParams();
  const id = q.get("id");
  if (id || q.get("new")) return <GalleryEditor key={id ?? "new"} id={id} />;
  return <GalleryList />;
}

export default function GalleriesPage() {
  return (
    <Suspense fallback={<p className="text-smoke">Loading…</p>}>
      <Router />
    </Suspense>
  );
}
