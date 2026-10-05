import type { Photo } from "@/content/types";

// One place that turns a Photo into a URL at a given width.
// Development uses picsum placeholders ("picsum:1011" or "picsum:1011?grayscale");
// production uses Cloudinary public IDs; absolute URLs pass through.
const CLOUD = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD;

export const WIDTHS = [480, 800, 1200, 1600, 2400];

export function imgUrl(photo: Photo, width: number): string {
  const height = Math.round((width * photo.height) / photo.width);
  if (photo.src.startsWith("picsum:")) {
    const [id, query = ""] = photo.src.slice(7).split("?");
    return `https://picsum.photos/id/${id}/${width}/${height}${query ? `?${query}` : ""}`;
  }
  if (photo.src.startsWith("http") || photo.src.startsWith("/") || photo.src.startsWith("data:")) return photo.src;
  return `https://res.cloudinary.com/${CLOUD}/image/upload/f_auto,q_auto,c_limit,w_${width}/${photo.src}`;
}

/** Full-size URL for client downloads (Cloudinary sends it as an attachment). */
export function downloadUrl(photo: Photo): string {
  if (photo.src.startsWith("picsum:") || photo.src.startsWith("http") || photo.src.startsWith("/")) {
    return imgUrl(photo, Math.min(photo.width, 3000));
  }
  return `https://res.cloudinary.com/${CLOUD}/image/upload/fl_attachment/${photo.src}`;
}

export function srcSet(photo: Photo, max = 2400): string {
  if (!photo.src.startsWith("picsum:") && (photo.src.startsWith("http") || photo.src.startsWith("/") || photo.src.startsWith("data:"))) return "";
  return WIDTHS.filter((w) => w <= max)
    .map((w) => `${imgUrl(photo, w)} ${w}w`)
    .join(", ");
}

/** ~1 KB blurred preview shown behind a photo while it loads (null when the source can't make one). */
export function placeholderUrl(photo: Photo): string | null {
  const height = Math.max(1, Math.round((32 * photo.height) / photo.width));
  if (photo.src.startsWith("picsum:")) {
    const [id, query = ""] = photo.src.slice(7).split("?");
    const gray = query.includes("grayscale") ? "&grayscale" : "";
    return `https://picsum.photos/id/${id}/32/${height}?blur=2${gray}`;
  }
  if (photo.src.startsWith("http") || photo.src.startsWith("/") || photo.src.startsWith("data:")) return null;
  return `https://res.cloudinary.com/${CLOUD}/image/upload/f_auto,q_1,w_32,e_blur:400/${photo.src}`;
}

/** Showreel URL: Cloudinary video public IDs get auto format/quality at the given width; URLs pass through. */
export function videoUrl(src: string, width: number): string {
  if (!src || src.startsWith("http") || src.startsWith("/") || src.startsWith("data:")) return src;
  return `https://res.cloudinary.com/${CLOUD}/video/upload/f_auto,q_auto,c_limit,w_${width}/${src}`;
}
