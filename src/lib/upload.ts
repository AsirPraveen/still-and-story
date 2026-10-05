"use client";

import type { Exif, Photo } from "@/content/types";

const CLOUD = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD;
const PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
const EMULATORS = process.env.NEXT_PUBLIC_USE_EMULATORS === "true";

export const uploadsEnabled = Boolean((CLOUD && PRESET) || EMULATORS);

async function readExif(file: File): Promise<Exif | undefined> {
  try {
    const exifr = (await import("exifr")).default;
    const t = await exifr.parse(file, ["Make", "Model", "LensModel", "FNumber", "ExposureTime", "ISO"]);
    if (!t) return undefined;
    const shutter = t.ExposureTime ? (t.ExposureTime >= 1 ? `${t.ExposureTime}s` : `1/${Math.round(1 / t.ExposureTime)}s`) : undefined;
    const exif: Exif = {
      camera: [t.Make, t.Model].filter(Boolean).join(" ").replace(/^(\w+) \1/i, "$1") || undefined,
      lens: t.LensModel || undefined,
      aperture: t.FNumber ? `f/${t.FNumber}` : undefined,
      shutter,
      iso: t.ISO || undefined,
    };
    return Object.values(exif).some(Boolean) ? exif : undefined;
  } catch {
    return undefined;
  }
}

/** Downscale in the browser so uploads stay small and free-tier credits last. */
async function resize(file: File, maxEdge: number, quality: number): Promise<{ blob: Blob; width: number; height: number }> {
  const bmp = await createImageBitmap(file).catch(() => {
    throw new Error("This browser can't read that photo (HEIC needs Safari) — export it as JPG and try again");
  });
  const scale = Math.min(1, maxEdge / Math.max(bmp.width, bmp.height));
  const width = Math.round(bmp.width * scale);
  const height = Math.round(bmp.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, width, height);
  const blob = await new Promise<Blob>((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error("encode failed"))), "image/jpeg", quality));
  return { blob, width, height };
}

const toDataUrl = (b: Blob) =>
  new Promise<string>((res) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result));
    r.readAsDataURL(b);
  });

const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];
const MAX_MB = 40;

/** Reject anything that isn't a reasonable photo before it costs bandwidth or credits. */
function check(file: File) {
  if (!ALLOWED.includes(file.type)) throw new Error("Only JPG, PNG, WebP or HEIC photos can be uploaded");
  if (file.size > MAX_MB * 1024 * 1024) throw new Error(`Photos must be under ${MAX_MB} MB`);
}

export async function uploadImage(file: File, folder: string): Promise<Photo> {
  check(file);
  const exif = await readExif(file);
  const alt = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");

  if (CLOUD && PRESET) {
    const { blob, width, height } = await resize(file, 2560, 0.9);
    const fd = new FormData();
    fd.append("file", blob, file.name);
    fd.append("upload_preset", PRESET);
    fd.append("folder", folder);
    const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/image/upload`, { method: "POST", body: fd });
    if (!res.ok) throw new Error(`Upload failed (${res.status})`);
    const data = (await res.json()) as { public_id: string; width?: number; height?: number };
    return { src: data.public_id, width: data.width ?? width, height: data.height ?? height, alt, exif };
  }

  if (EMULATORS) {
    // Local testing only: a small inline image instead of a real upload.
    const { blob, width, height } = await resize(file, 640, 0.7);
    return { src: await toDataUrl(blob), width, height, alt, exif };
  }

  throw new Error("Uploads need Cloudinary: set NEXT_PUBLIC_CLOUDINARY_CLOUD and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET.");
}

/** Add a photo by URL (e.g. one already on Cloudinary); reads its real size. */
export async function photoFromUrl(url: string): Promise<Photo> {
  const im = new Image();
  im.src = url;
  await im.decode();
  return { src: url, width: im.naturalWidth, height: im.naturalHeight, alt: "" };
}

const VIDEO_TYPES = ["video/mp4", "video/quicktime", "video/webm"];
const VIDEO_MAX_MB = 100; // Cloudinary free plan's per-video limit

export const videoUploadsEnabled = Boolean(CLOUD && PRESET);

/** Upload a showreel to Cloudinary; returns its public ID (delivered with f_auto,q_auto). */
export async function uploadVideo(file: File, folder: string, onProgress?: (pct: number) => void): Promise<string> {
  if (!videoUploadsEnabled) throw new Error("Video uploads need Cloudinary set up — paste a video URL instead.");
  if (!VIDEO_TYPES.includes(file.type)) throw new Error("Use an MP4, MOV or WebM video");
  if (file.size > VIDEO_MAX_MB * 1024 * 1024) throw new Error(`Videos must be under ${VIDEO_MAX_MB} MB — export a shorter or smaller cut`);
  const fd = new FormData();
  fd.append("file", file);
  fd.append("upload_preset", PRESET!);
  fd.append("folder", folder);
  // XHR (not fetch) so a 50 MB upload can show progress.
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `https://api.cloudinary.com/v1_1/${CLOUD}/video/upload`);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve((JSON.parse(xhr.responseText) as { public_id: string }).public_id);
      else reject(new Error(`Upload failed (${xhr.status})`));
    };
    xhr.onerror = () => reject(new Error("Upload failed — check the connection"));
    xhr.send(fd);
  });
}
