"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { ClientGallery } from "@/content/types";
import { getOne, listCol, patchOne, removeOne, saveOne, secretToken, type WithId } from "@/lib/admin-db";
import { galleryDocId, galleryLink, isValidPin } from "@/lib/gallery-id";
import { imgUrl } from "@/lib/img";
import { serverTimestamp } from "firebase/firestore";
import { Button, Card, Num, PageHeader, Text, Toggle, useSaver, useToast } from "@/components/admin/ui";
import { PhotoGrid } from "@/components/admin/PhotoPicker";

const origin = () => (typeof window !== "undefined" ? window.location.origin : "");
const tokenOf = (g: ClientGallery) => g.linkToken || g.id;

function GalleryList() {
  const [rows, setRows] = useState<WithId<ClientGallery>[] | null>(null);
  useEffect(() => {
    listCol<ClientGallery>("galleries").then((r) => setRows(r.sort((a, b) => (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0))));
  }, []);
  return (
    <>
      <PageHeader
        title="Client galleries"
        sub="Private galleries for delivering photos. Clients open a secret link (and PIN, if set), pick favourites or their album photos, and download."
        actions={<Link href="/admin/galleries/?new=1" className="rounded-md bg-accent px-4 py-2.5 text-sm font-medium text-ink">+ New gallery</Link>}
      />
      {!rows ? (
        <p className="text-smoke">Loading…</p>
      ) : rows.length === 0 ? (
        <Card><p className="text-sm text-smoke">No client galleries yet.</p></Card>
      ) : (
        <ul className="space-y-2">
          {rows.map((g) => {
            const proofing = (g.selectionLimit ?? 0) > 0;
            return (
              <li key={g.id}>
                <Link href={`/admin/galleries/?id=${g.id}`} className="flex items-center justify-between gap-4 rounded-lg border border-line p-4 hover:border-paper/30">
                  <span className="min-w-0">
                    <span className="block truncate">
                      {g.title} {g.pin && <span className="ml-1 text-xs text-smoke">· PIN</span>}
                    </span>
                    <span className="block truncate text-xs text-smoke">
                      For {g.clientName} · {g.photos.length} photos{g.expiresAt ? ` · until ${g.expiresAt}` : ""}
                    </span>
                  </span>
                  {proofing && g.submittedAt ? (
                    <span className="shrink-0 rounded-full bg-accent px-3 py-1 text-xs text-ink">Selection in: {g.favourites?.length ?? 0}</span>
                  ) : (
                    <span className="shrink-0 rounded-full bg-grease/20 px-3 py-1 text-xs text-paper">
                      ♥ {g.favourites?.length ?? 0}
                      {proofing ? ` / ${g.selectionLimit}` : ""}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

function GalleryEditor({ id }: { id: string | null }) {
  const router = useRouter();
  const toast = useToast();
  const { busy, run } = useSaver();
  const [g, setG] = useState<ClientGallery | null>(
    id ? null : { id: "", linkToken: secretToken(), pin: "", title: "", clientName: "", photos: [], favourites: [], comments: {}, expiresAt: "", allowDownload: true, selectionLimit: 0 },
  );

  useEffect(() => {
    if (id) getOne<ClientGallery>("galleries", id).then((d) => d && setG({ ...d, favourites: d.favourites ?? [], comments: d.comments ?? {}, linkToken: d.linkToken || id, id }));
  }, [id]);

  if (!g) return <p className="text-smoke">Loading…</p>;
  const set = <K extends keyof ClientGallery>(k: K, v: ClientGallery[K]) => setG({ ...g, [k]: v });
  const token = tokenOf(g);
  const hasPin = Boolean(g.pin);
  const link = galleryLink(origin(), token, hasPin);
  const proofing = (g.selectionLimit ?? 0) > 0;
  const picked = g.photos.map((p, i) => ({ p, i })).filter(({ p }) => g.favourites.includes(p.src));

  const save = async () => {
    if (!g.title || !g.clientName) return toast("Add a title and the client's name", "error");
    if (g.pin && !isValidPin(g.pin)) return toast("The PIN must be 4–6 digits", "error");
    // A PIN changes the document ID (it's a hash of link + PIN), so moving PINs means moving the doc.
    const docId = await galleryDocId(token, g.pin);
    const ok = await run(async () => {
      await saveOne("galleries", docId, { ...g, linkToken: token, pin: g.pin || "", createdAt: g.createdAt ?? serverTimestamp() });
      if (id && id !== docId) await removeOne("galleries", id);
    }, "Gallery saved — the link works now");
    if (ok && id !== docId) router.replace(`/admin/galleries/?id=${docId}`);
  };

  const downloadPickList = () => {
    const rows = [["#", "Photo", "Description", "Client note"], ...picked.map(({ p, i }) => [String(i + 1), p.src.split("/").pop() ?? p.src, p.alt, g.comments?.[p.src] ?? ""])];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `${g.clientName.replace(/\W+/g, "-")}-album-picks.csv`;
    a.click();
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
            <Text
              label="PIN (optional)"
              value={g.pin ?? ""}
              onChange={(v) => set("pin", v.replace(/\D/g, "").slice(0, 6))}
              placeholder="e.g. 4821"
              hint="4–6 digits. Without it, the link alone can't open the gallery. Changing it later invalidates the old PIN."
            />
          </Card>

          <Card title="Album selection (proofing)">
            <Toggle
              checked={proofing}
              onChange={(v) => set("selectionLimit", v ? Math.max(40, g.selectionLimit ?? 0) : 0)}
              label="Ask the client to pick their album photos"
              hint="They see a counter, can leave a note on any photo, and press Send when done."
            />
            {proofing && <Num label="How many photos should they pick?" value={g.selectionLimit ?? 40} onChange={(v) => set("selectionLimit", Math.max(1, Math.round(v)))} />}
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
                  href={`https://wa.me/?text=${encodeURIComponent(
                    `Hi ${g.clientName}! Your photos are ready ✨\n${link}\n${proofing ? `Please pick your ${g.selectionLimit} favourites for the album and press "Send my selection".` : "Tap ♥ on your favourites."}${hasPin ? "\nI'll send your PIN separately." : ""}`,
                  )}`}
                >
                  Send link on WhatsApp
                </a>
                {hasPin && (
                  <a className="rounded-md border border-line px-4 py-2.5 text-sm" target="_blank" rel="noopener" href={`https://wa.me/?text=${encodeURIComponent(`Your gallery PIN: ${g.pin}`)}`}>
                    Send PIN separately
                  </a>
                )}
                <a className="rounded-md border border-line px-4 py-2.5 text-sm" href={link} target="_blank" rel="noopener">Preview ↗</a>
              </div>
              <p className="text-xs text-smoke">Anyone with this link{hasPin ? " and the PIN" : ""} can view the gallery. Send the PIN in a separate message or a call.</p>
            </Card>
          )}

          {id && (
            <Card
              title={proofing ? `Album picks (${g.favourites.length}${proofing ? ` / ${g.selectionLimit}` : ""})` : `Client favourites (${g.favourites.length})`}
              actions={picked.length ? <Button kind="ghost" onClick={downloadPickList}>Download list</Button> : undefined}
            >
              {proofing && (
                <p className={`text-sm ${g.submittedAt ? "text-accent" : "text-smoke"}`}>
                  {g.submittedAt?.seconds
                    ? `Selection sent on ${new Date(g.submittedAt.seconds * 1000).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}. Picks are locked.`
                    : "Not sent yet. Picks appear here as the client makes them."}
                </p>
              )}
              {picked.length === 0 ? (
                <p className="text-sm text-smoke">None yet.</p>
              ) : (
                <ul className="max-h-80 space-y-2 overflow-y-auto pr-1">
                  {picked.map(({ p, i }) => (
                    <li key={p.src} className="flex gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={imgUrl(p, 480)} alt="" className="h-12 w-16 shrink-0 rounded object-cover" />
                      <span className="min-w-0 text-sm">
                        <span className="text-smoke">#{i + 1}</span> {p.alt}
                        {g.comments?.[p.src] && <span className="block text-accent">“{g.comments[p.src]}”</span>}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              {proofing && g.submittedAt && (
                <Button
                  kind="ghost"
                  onClick={() =>
                    run(async () => {
                      await patchOne("galleries", g.id, { submittedAt: null });
                      set("submittedAt", null);
                    }, "Selection reopened — the client can change their picks")
                  }
                >
                  Reopen selection
                </Button>
              )}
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
          <PhotoGrid folder={`galleries/${token}`} photos={g.photos} onChange={(p) => set("photos", p)} favourites={g.favourites} />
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
