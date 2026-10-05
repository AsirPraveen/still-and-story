"use client";

import { useRef, useState } from "react";
import type { Photo } from "@/content/types";
import { imgUrl } from "@/lib/img";
import { photoFromUrl, uploadImage, uploadsEnabled } from "@/lib/upload";
import { Button, Field, useToast } from "./ui";

function Thumb({ photo, className = "" }: { photo: Photo; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={imgUrl(photo, 480)} alt={photo.alt} className={`h-full w-full object-cover ${className}`} draggable={false} />;
}

function useUploader(folder: string) {
  const toast = useToast();
  const [progress, setProgress] = useState<string | null>(null);
  const upload = async (files: FileList | File[]): Promise<Photo[]> => {
    const list = Array.from(files).filter((f) => f.type.startsWith("image/"));
    const out: Photo[] = [];
    for (let i = 0; i < list.length; i++) {
      setProgress(`Uploading ${i + 1} of ${list.length}…`);
      try {
        out.push(await uploadImage(list[i], folder));
      } catch (e) {
        toast(`${list[i].name}: ${(e as Error).message}`, "error");
      }
    }
    setProgress(null);
    return out;
  };
  const byUrl = async (): Promise<Photo | null> => {
    const url = window.prompt("Paste an image URL");
    if (!url) return null;
    try {
      return await photoFromUrl(url.trim());
    } catch {
      toast("Couldn't load that image URL", "error");
      return null;
    }
  };
  return { progress, upload, byUrl };
}

/** One photo: cover, portrait, poster. */
export function PhotoField({ label, value, onChange, folder, hint }: { label: string; value?: Photo | null; onChange: (p: Photo | null) => void; folder: string; hint?: string }) {
  const file = useRef<HTMLInputElement>(null);
  const { progress, upload, byUrl } = useUploader(folder);
  return (
    <Field label={label} hint={hint}>
      <div className="flex items-center gap-4">
        <div className="relative h-24 w-36 shrink-0 overflow-hidden rounded-md border border-line bg-ink">
          {value ? <Thumb photo={value} /> : <span className="flex h-full items-center justify-center text-xs text-smoke">No photo</span>}
        </div>
        <div className="flex flex-wrap gap-2">
          {uploadsEnabled && (
            <Button kind="ghost" onClick={() => file.current?.click()} disabled={Boolean(progress)}>
              {progress ?? (value ? "Replace" : "Upload")}
            </Button>
          )}
          <Button kind="ghost" onClick={async () => { const p = await byUrl(); if (p) onChange({ ...p, alt: value?.alt ?? "" }); }}>
            Use URL
          </Button>
          {value && (
            <Button kind="ghost" onClick={() => onChange(null)}>
              Remove
            </Button>
          )}
        </div>
        <input
          ref={file}
          type="file"
          accept="image/*"
          hidden
          onChange={async (e) => {
            if (!e.target.files?.length) return;
            const [p] = await upload(e.target.files);
            if (p) onChange(p);
            e.target.value = "";
          }}
        />
      </div>
      {value && (
        <input
          className="mt-2 w-full rounded-md border border-line bg-ink-2 px-3 py-2 text-sm"
          placeholder="Describe the photo (for SEO and screen readers)"
          value={value.alt}
          onChange={(e) => onChange({ ...value, alt: e.target.value })}
        />
      )}
    </Field>
  );
}

/** Many photos: drag-and-drop upload, reorder, cover, alt text, delete. */
export function PhotoGrid({
  photos,
  onChange,
  folder,
  coverSrc,
  onCover,
  favourites,
}: {
  photos: Photo[];
  onChange: (p: Photo[]) => void;
  folder: string;
  coverSrc?: string;
  onCover?: (p: Photo) => void;
  favourites?: string[];
}) {
  const file = useRef<HTMLInputElement>(null);
  const { progress, upload, byUrl } = useUploader(folder);
  const [drag, setDrag] = useState<number | null>(null);
  const [over, setOver] = useState(false);
  const [editing, setEditing] = useState<number | null>(null);

  const add = async (files: FileList | File[]) => {
    const added = await upload(files);
    if (added.length) onChange([...photos, ...added]);
  };
  const move = (from: number, to: number) => {
    if (to < 0 || to >= photos.length || from === to) return;
    const next = [...photos];
    const [p] = next.splice(from, 1);
    next.splice(to, 0, p);
    onChange(next);
  };

  return (
    <div>
      <div
        onDragOver={(e) => {
          if (e.dataTransfer.types.includes("Files")) {
            e.preventDefault();
            setOver(true);
          }
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          if (!e.dataTransfer.files.length) return;
          e.preventDefault();
          setOver(false);
          add(e.dataTransfer.files);
        }}
        className={`mb-4 flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed p-6 text-center transition-colors ${over ? "border-accent bg-accent/10" : "border-line"}`}
      >
        <p className="text-sm text-paper/80">{progress ?? (uploadsEnabled ? "Drop photos here, or" : "Uploads need Cloudinary set up — add photos by URL meanwhile.")}</p>
        <div className="flex gap-2">
          {uploadsEnabled && (
            <Button onClick={() => file.current?.click()} disabled={Boolean(progress)}>
              Choose photos
            </Button>
          )}
          <Button kind="ghost" onClick={async () => { const p = await byUrl(); if (p) onChange([...photos, p]); }}>
            Add by URL
          </Button>
        </div>
        <input ref={file} type="file" accept="image/*" multiple hidden onChange={(e) => { if (e.target.files) add(e.target.files); e.target.value = ""; }} />
      </div>

      <p className="mb-2 text-xs text-smoke">{photos.length} photos · drag to reorder · ★ sets the cover</p>
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
        {photos.map((p, i) => (
          <li
            key={p.src + i}
            draggable
            onDragStart={() => setDrag(i)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (drag !== null) move(drag, i);
              setDrag(null);
            }}
            className={`group relative aspect-square overflow-hidden rounded-md border bg-ink ${coverSrc === p.src ? "border-accent" : "border-line"} ${drag === i ? "opacity-40" : ""}`}
          >
            <Thumb photo={p} />
            {favourites?.includes(p.src) && <span className="absolute left-1 top-1 rounded-full bg-grease px-1.5 text-[10px] text-paper">♥</span>}
            <div className="absolute inset-x-0 bottom-0 flex justify-between bg-ink/80 p-1 text-xs opacity-100 md:opacity-0 md:group-hover:opacity-100">
              <span className="flex">
                <button type="button" className="px-1.5 hover:text-accent" onClick={() => move(i, i - 1)} aria-label="Move earlier">←</button>
                <button type="button" className="px-1.5 hover:text-accent" onClick={() => move(i, i + 1)} aria-label="Move later">→</button>
              </span>
              <span className="flex">
                {onCover && (
                  <button type="button" className={`px-1.5 ${coverSrc === p.src ? "text-accent" : "hover:text-accent"}`} onClick={() => onCover(p)} aria-label="Set as cover">★</button>
                )}
                <button type="button" className="px-1.5 hover:text-accent" onClick={() => setEditing(i)} aria-label="Edit description">✎</button>
                <button type="button" className="px-1.5 hover:text-grease" onClick={() => onChange(photos.filter((_, k) => k !== i))} aria-label="Remove photo">✕</button>
              </span>
            </div>
          </li>
        ))}
      </ul>

      {editing !== null && photos[editing] && (
        <div className="mt-4 flex gap-2">
          <input
            autoFocus
            className="w-full rounded-md border border-line bg-ink-2 px-3 py-2 text-sm"
            placeholder="Describe photo"
            value={photos[editing].alt}
            onChange={(e) => onChange(photos.map((p, k) => (k === editing ? { ...p, alt: e.target.value } : p)))}
          />
          <Button kind="ghost" onClick={() => setEditing(null)}>
            Done
          </Button>
        </div>
      )}
    </div>
  );
}
