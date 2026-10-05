"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { ClientGallery, Photo } from "@/content/types";
import { downloadUrl } from "@/lib/img";
import { today } from "@/lib/format";
import { firebaseEnabled } from "@/lib/env";
import Img from "./Img";
import Lightbox from "./Lightbox";

type State = { kind: "loading" } | { kind: "missing" } | { kind: "expired" } | { kind: "ready"; g: ClientGallery };

export default function ClientGalleryView() {
  const id = useSearchParams().get("id") ?? "";
  const [state, setState] = useState<State>({ kind: "loading" });
  const [onlyFavs, setOnlyFavs] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const [zipping, setZipping] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    (async () => {
      if (!id || !firebaseEnabled) return live && setState({ kind: "missing" });
      const { getDb } = await import("@/lib/firebase");
      const { doc, getDoc } = await import("firebase/firestore");
      try {
        const snap = await getDoc(doc(getDb(), "galleries", id));
        if (!live) return;
        if (!snap.exists()) return setState({ kind: "missing" });
        const data = snap.data() as Omit<ClientGallery, "id">;
        const g: ClientGallery = { ...data, favourites: data.favourites ?? [], id: snap.id };
        setState(g.expiresAt && g.expiresAt < today() ? { kind: "expired" } : { kind: "ready", g });
      } catch (e) {
        // Rules refuse expired galleries (and unknown links) with permission-denied.
        if (live) setState({ kind: (e as { code?: string }).code === "permission-denied" ? "expired" : "missing" });
      }
    })();
    return () => {
      live = false;
    };
  }, [id]);

  const g = state.kind === "ready" ? state.g : null;
  const shown = useMemo(() => (g ? (onlyFavs ? g.photos.filter((p) => g.favourites.includes(p.src)) : g.photos) : []), [g, onlyFavs]);

  async function toggleFav(p: Photo) {
    if (!g) return;
    const isFav = g.favourites.includes(p.src);
    const favourites = isFav ? g.favourites.filter((s) => s !== p.src) : [...g.favourites, p.src];
    setState({ kind: "ready", g: { ...g, favourites } }); // optimistic
    const { getDb } = await import("@/lib/firebase");
    const { doc, updateDoc } = await import("firebase/firestore");
    try {
      await updateDoc(doc(getDb(), "galleries", g.id), { favourites });
    } catch {
      setState({ kind: "ready", g }); // roll back
    }
  }

  async function downloadAll(photos: Photo[]) {
    if (!g || !photos.length) return;
    const { zipSync } = await import("fflate");
    const files: Record<string, Uint8Array> = {};
    for (let i = 0; i < photos.length; i++) {
      setZipping(`Preparing ${i + 1} of ${photos.length}…`);
      const res = await fetch(downloadUrl(photos[i]));
      files[`${String(i + 1).padStart(3, "0")}.jpg`] = new Uint8Array(await res.arrayBuffer());
    }
    setZipping("Zipping…");
    const zip = zipSync(files, { level: 0 });
    const url = URL.createObjectURL(new Blob([zip.buffer as ArrayBuffer], { type: "application/zip" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${g.title.replace(/[^\w-]+/g, "-")}.zip`;
    a.click();
    URL.revokeObjectURL(url);
    setZipping(null);
  }

  if (state.kind === "loading") return <div className="flex min-h-svh items-center justify-center bg-ink"><span className="label">Developing your gallery…</span></div>;
  if (state.kind !== "ready")
    return (
      <div className="flex min-h-svh flex-col items-center justify-center gap-4 bg-ink px-6 text-center">
        <span className="label">{state.kind === "expired" ? "This gallery has closed" : "Gallery not found"}</span>
        <p className="max-w-md font-display text-3xl font-light">
          {state.kind === "expired" ? "It may have expired, or the link may be incomplete. Ask your photographer to reopen it — the photos are safe." : "Check the link you were sent, or ask your photographer for a new one."}
        </p>
      </div>
    );

  const gal = state.g;
  return (
    <div className="min-h-svh bg-ink px-4 pb-24 pt-10 md:px-8">
      <header className="mx-auto max-w-[1600px]">
        <span className="label">Private gallery · for {gal.clientName}</span>
        <h1 className="mt-4 font-display text-[clamp(44px,8vw,120px)] font-light leading-[0.9]">{gal.title}</h1>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-y border-line py-4">
          <div className="flex gap-2">
            <button type="button" onClick={() => setOnlyFavs(false)} className={`label rounded-full border px-4 py-2 ${!onlyFavs ? "border-accent !text-paper" : "border-line"}`}>
              All {gal.photos.length}
            </button>
            <button type="button" onClick={() => setOnlyFavs(true)} className={`label rounded-full border px-4 py-2 ${onlyFavs ? "border-accent !text-paper" : "border-line"}`}>
              ♥ Favourites {gal.favourites.length}
            </button>
          </div>
          {gal.allowDownload && (
            <button type="button" disabled={Boolean(zipping)} onClick={() => downloadAll(shown)} className="rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-ink disabled:opacity-60">
              {zipping ?? `Download ${onlyFavs ? "favourites" : "all"} (${shown.length})`}
            </button>
          )}
        </div>
        <p className="mt-3 text-sm text-smoke">Tap ♥ on the frames you love — your photographer sees your picks instantly.</p>
      </header>

      <ul className="mx-auto mt-8 max-w-[1600px] columns-2 gap-3 md:columns-3 lg:columns-4">
        {shown.map((p, i) => {
          const fav = gal.favourites.includes(p.src);
          return (
            <li key={p.src} className="group relative mb-3 break-inside-avoid">
              <button type="button" onClick={() => setOpen(i)} className="block w-full" aria-label={`Open photo ${i + 1}`}>
                <Img photo={p} sizes="(min-width:1024px) 25vw, 50vw" max={1200} className="w-full" />
              </button>
              <div className="absolute inset-x-2 bottom-2 flex justify-between opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100">
                <button
                  type="button"
                  onClick={() => toggleFav(p)}
                  aria-pressed={fav}
                  aria-label={fav ? "Remove from favourites" : "Add to favourites"}
                  className={`flex h-9 w-9 items-center justify-center rounded-full backdrop-blur ${fav ? "bg-grease text-paper" : "bg-ink/60 text-paper"}`}
                >
                  ♥
                </button>
                {gal.allowDownload && (
                  <a href={downloadUrl(p)} download target="_blank" rel="noopener" className="label flex h-9 items-center rounded-full bg-ink/60 px-3 !text-paper backdrop-blur">
                    ↓
                  </a>
                )}
              </div>
              {fav && <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-grease md:group-hover:opacity-0" aria-hidden />}
            </li>
          );
        })}
      </ul>
      {open !== null && <Lightbox photos={shown} index={open} title={gal.title} place={gal.clientName} onClose={() => setOpen(null)} onIndex={setOpen} />}
    </div>
  );
}
