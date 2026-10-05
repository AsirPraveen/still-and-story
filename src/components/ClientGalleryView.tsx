"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { ClientGallery, Photo } from "@/content/types";
import { downloadUrl } from "@/lib/img";
import { today } from "@/lib/format";
import { firebaseEnabled } from "@/lib/env";
import { galleryDocId, isValidPin } from "@/lib/gallery-id";
import { notifyPhotographer } from "@/lib/notify";
import Img from "./Img";
import Lightbox from "./Lightbox";

type State =
  | { kind: "loading" }
  | { kind: "missing" }
  | { kind: "expired" }
  | { kind: "needPin"; wrong?: boolean }
  | { kind: "ready"; g: ClientGallery };

const pinKey = (token: string) => `gpin:${token}`;

export default function ClientGalleryView() {
  const params = useSearchParams();
  const token = params.get("id") ?? "";
  const pinRequired = params.get("pin") === "1";
  const [state, setState] = useState<State>({ kind: "loading" });
  const [onlyPicks, setOnlyPicks] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const [zipping, setZipping] = useState<string | null>(null);
  const [note, setNote] = useState<{ src: string; text: string } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(
    async (pin?: string) => {
      if (!token || !firebaseEnabled) return setState({ kind: "missing" });
      const docId = await galleryDocId(token, pin);
      const { getDb } = await import("@/lib/firebase");
      const { doc, getDoc } = await import("firebase/firestore");
      try {
        const snap = await getDoc(doc(getDb(), "galleries", docId));
        if (!snap.exists()) return setState(pin ? { kind: "needPin", wrong: true } : { kind: "missing" });
        const data = snap.data() as Omit<ClientGallery, "id">;
        const g: ClientGallery = { ...data, photos: data.photos ?? [], favourites: data.favourites ?? [], comments: data.comments ?? {}, id: snap.id };
        if (pin) {
          try {
            sessionStorage.setItem(pinKey(token), pin);
          } catch {}
        }
        setState(g.expiresAt && g.expiresAt < today() ? { kind: "expired" } : { kind: "ready", g });
      } catch (e) {
        // The rules answer permission-denied for expired galleries and for wrong PINs / unknown links.
        const denied = (e as { code?: string }).code === "permission-denied";
        setState(pin && denied ? { kind: "needPin", wrong: true } : { kind: denied ? "expired" : "missing" });
      }
    },
    [token],
  );

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = sessionStorage.getItem(pinKey(token));
    } catch {}
    // A microtask, not requestAnimationFrame: rAF is paused in background tabs, which would hang the load.
    let live = true;
    Promise.resolve().then(() => {
      if (!live) return;
      if (pinRequired && !saved) setState({ kind: "needPin" });
      else load(saved ?? undefined);
    });
    return () => {
      live = false;
    };
  }, [token, pinRequired, load]);

  const g = state.kind === "ready" ? state.g : null;
  const proofing = (g?.selectionLimit ?? 0) > 0;
  const submitted = Boolean(g?.submittedAt);
  const limit = g?.selectionLimit ?? 0;
  const picks = g?.favourites ?? [];
  const shown = useMemo(() => (g ? (onlyPicks ? g.photos.filter((p) => g.favourites.includes(p.src)) : g.photos) : []), [g, onlyPicks]);

  /** Optimistic write of the client-editable fields; rolls back if the rules refuse it. */
  async function save(next: ClientGallery, patch: Partial<Pick<ClientGallery, "favourites" | "comments">> | "submit") {
    if (!g) return false;
    const before = g;
    setState({ kind: "ready", g: next });
    const { getDb } = await import("@/lib/firebase");
    const { doc, updateDoc, serverTimestamp } = await import("firebase/firestore");
    try {
      await updateDoc(doc(getDb(), "galleries", g.id), patch === "submit" ? { submittedAt: serverTimestamp() } : patch);
      return true;
    } catch {
      setState({ kind: "ready", g: before });
      setNotice("That didn't save — check your connection and try again.");
      return false;
    }
  }

  function togglePick(p: Photo) {
    if (!g || submitted) return;
    const isPick = g.favourites.includes(p.src);
    if (!isPick && limit && g.favourites.length >= limit) {
      setNotice(`You've picked ${limit} — remove one to choose another.`);
      return;
    }
    setNotice(null);
    const favourites = isPick ? g.favourites.filter((s) => s !== p.src) : [...g.favourites, p.src];
    save({ ...g, favourites }, { favourites });
  }

  function saveNote() {
    if (!g || !note) return;
    const comments = { ...(g.comments ?? {}) };
    if (note.text.trim()) comments[note.src] = note.text.trim().slice(0, 500);
    else delete comments[note.src];
    setNote(null);
    save({ ...g, comments }, { comments });
  }

  async function submitSelection() {
    if (!g || !picks.length) return;
    const n = picks.length;
    if (!window.confirm(`Send your ${n} pick${n === 1 ? "" : "s"} to your photographer? You won't be able to change them after this.`)) return;
    const ok = await save({ ...g, submittedAt: { seconds: Math.floor(Date.now() / 1000) } }, "submit");
    if (!ok) return;
    const list = g.photos
      .map((p, i) => ({ p, i }))
      .filter(({ p }) => g.favourites.includes(p.src))
      .map(({ p, i }) => `#${i + 1} ${p.alt || ""}${g.comments?.[p.src] ? ` — note: ${g.comments[p.src]}` : ""}`)
      .join("\n");
    notifyPhotographer(`Album selection from ${g.clientName}: ${n} photos`, { gallery: g.title, client: g.clientName, picks: String(n), list });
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

  if (state.kind === "needPin")
    return (
      <div className="flex min-h-svh items-center justify-center bg-ink px-6">
        <form
          className="w-full max-w-sm text-center"
          onSubmit={(e) => {
            e.preventDefault();
            const pin = String(new FormData(e.currentTarget).get("pin") ?? "");
            if (!isValidPin(pin)) return setState({ kind: "needPin", wrong: true });
            setState({ kind: "loading" });
            load(pin.trim());
          }}
        >
          <span className="label">Private gallery</span>
          <h1 className="mt-4 font-display text-4xl font-light">Enter your PIN</h1>
          <p className="mt-3 text-sm text-smoke">Your photographer sent it to you separately.</p>
          <input
            name="pin"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            autoFocus
            aria-label="Gallery PIN"
            className="mt-8 w-full border-0 border-b border-line bg-transparent py-3 text-center font-mono text-3xl tracking-[0.5em] text-paper focus:border-accent focus:outline-none"
          />
          {state.wrong && <p className="mt-3 text-sm text-grease" role="alert">That PIN didn&apos;t work. Check it and try again.</p>}
          <button type="submit" className="mt-8 w-full rounded-full bg-accent py-3 font-medium text-ink">Open gallery</button>
        </form>
      </div>
    );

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
  const pickWord = proofing ? "Picks" : "Favourites";
  return (
    <div className="min-h-svh bg-ink px-4 pb-32 pt-10 md:px-8">
      <header className="mx-auto max-w-[1600px]">
        <span className="label">Private gallery · for {gal.clientName}</span>
        <h1 className="mt-4 font-display text-[clamp(44px,8vw,120px)] font-light leading-[0.9]">{gal.title}</h1>

        {proofing && (
          <div className={`mt-8 rounded-lg border p-4 md:p-5 ${submitted ? "border-line" : "border-accent/60 bg-accent/5"}`}>
            {submitted ? (
              <p className="text-paper/90">
                <span className="mr-2 text-accent">✓</span>
                Selection sent{gal.submittedAt?.seconds ? ` on ${new Date(gal.submittedAt.seconds * 1000).toLocaleDateString("en-IN", { day: "numeric", month: "long" })}` : ""}: {picks.length} photos. Your photographer will take it from here.
              </p>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-display text-2xl font-light">
                    Pick your album photos: <span className="tabular-nums text-accent">{picks.length}</span> / {limit}
                  </p>
                  <p className="mt-1 text-sm text-smoke">Tap ♥ to pick, ✎ to leave a note on a photo (cropping, retouching, &quot;make this the cover&quot;).</p>
                </div>
                <button type="button" disabled={!picks.length} onClick={submitSelection} className="rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-ink disabled:opacity-40">
                  Send my selection
                </button>
              </div>
            )}
            <div className="mt-3 h-1 overflow-hidden rounded-full bg-line">
              <div className="h-full bg-accent transition-[width] duration-500" style={{ width: `${Math.min(100, (picks.length / limit) * 100)}%` }} />
            </div>
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-y border-line py-4">
          <div className="flex gap-2">
            <button type="button" onClick={() => setOnlyPicks(false)} className={`label rounded-full border px-4 py-2 ${!onlyPicks ? "border-accent !text-paper" : "border-line"}`}>
              All {gal.photos.length}
            </button>
            <button type="button" onClick={() => setOnlyPicks(true)} className={`label rounded-full border px-4 py-2 ${onlyPicks ? "border-accent !text-paper" : "border-line"}`}>
              ♥ {pickWord} {picks.length}
            </button>
          </div>
          {gal.allowDownload && (
            <button type="button" disabled={Boolean(zipping)} onClick={() => downloadAll(shown)} className="rounded-full border border-line px-5 py-2.5 text-sm text-paper hover:border-paper/40 disabled:opacity-60">
              {zipping ?? `Download ${onlyPicks ? pickWord.toLowerCase() : "all"} (${shown.length})`}
            </button>
          )}
        </div>
        {!proofing && <p className="mt-3 text-sm text-smoke">Tap ♥ on the frames you love — your photographer sees your picks instantly.</p>}
        {notice && <p className="mt-3 text-sm text-accent" role="status">{notice}</p>}
      </header>

      <ul className="mx-auto mt-8 max-w-[1600px] columns-2 gap-3 md:columns-3 lg:columns-4">
        {shown.map((p, i) => {
          const fav = gal.favourites.includes(p.src);
          const hasNote = Boolean(gal.comments?.[p.src]);
          return (
            <li key={p.src} className="group relative mb-3 break-inside-avoid">
              <button type="button" onClick={() => setOpen(i)} className="block w-full" aria-label={`Open photo ${i + 1}`}>
                <Img photo={p} sizes="(min-width:1024px) 25vw, 50vw" max={1200} className="w-full" />
              </button>
              <div className="absolute inset-x-2 bottom-2 flex justify-between gap-2 opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100">
                <span className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => togglePick(p)}
                    disabled={submitted}
                    aria-pressed={fav}
                    aria-label={fav ? `Remove from ${pickWord.toLowerCase()}` : `Add to ${pickWord.toLowerCase()}`}
                    className={`flex h-9 w-9 items-center justify-center rounded-full backdrop-blur disabled:cursor-default ${fav ? "bg-grease text-paper" : "bg-ink/60 text-paper"}`}
                  >
                    ♥
                  </button>
                  {proofing && !submitted && (
                    <button
                      type="button"
                      onClick={() => setNote({ src: p.src, text: gal.comments?.[p.src] ?? "" })}
                      aria-label={hasNote ? "Edit your note" : "Add a note"}
                      className={`flex h-9 w-9 items-center justify-center rounded-full backdrop-blur ${hasNote ? "bg-accent text-ink" : "bg-ink/60 text-paper"}`}
                    >
                      ✎
                    </button>
                  )}
                </span>
                {gal.allowDownload && (
                  <a href={downloadUrl(p)} download target="_blank" rel="noopener" aria-label="Download photo" className="label flex h-9 items-center rounded-full bg-ink/60 px-3 !text-paper backdrop-blur">
                    ↓
                  </a>
                )}
              </div>
              <span className="absolute right-2 top-2 flex gap-1 md:group-hover:opacity-0" aria-hidden>
                {hasNote && <span className="h-2.5 w-2.5 rounded-full bg-accent" />}
                {fav && <span className="h-2.5 w-2.5 rounded-full bg-grease" />}
              </span>
              {hasNote && submitted && <p className="mt-1 text-xs text-smoke">Note: {gal.comments?.[p.src]}</p>}
            </li>
          );
        })}
      </ul>

      {note && (
        <div className="fixed inset-x-0 bottom-0 z-[85] border-t border-line bg-ink-2 p-4 md:inset-x-auto md:bottom-6 md:right-6 md:w-96 md:rounded-lg md:border" role="dialog" aria-label="Note for this photo">
          <label className="label" htmlFor="photo-note">Note for this photo</label>
          <textarea
            id="photo-note"
            autoFocus
            rows={3}
            maxLength={500}
            value={note.text}
            onChange={(e) => setNote({ ...note, text: e.target.value })}
            placeholder="e.g. crop tighter, brighten, use as the album cover"
            className="mt-2 w-full resize-none rounded-md border border-line bg-ink p-3 text-sm text-paper focus:border-accent focus:outline-none"
          />
          <div className="mt-3 flex justify-end gap-2">
            <button type="button" onClick={() => setNote(null)} className="rounded-full border border-line px-4 py-2 text-sm">Cancel</button>
            <button type="button" onClick={saveNote} className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-ink">Save note</button>
          </div>
        </div>
      )}

      {open !== null && <Lightbox photos={shown} index={open} title={gal.title} place={gal.clientName} onClose={() => setOpen(null)} onIndex={setOpen} />}
    </div>
  );
}
