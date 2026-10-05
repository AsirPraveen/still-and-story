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
