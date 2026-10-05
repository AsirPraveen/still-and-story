import type { Photo } from "@/content/types";
import { imgUrl, placeholderUrl, srcSet } from "@/lib/img";

type Props = {
  photo: Photo;
  sizes?: string;
  className?: string;
  priority?: boolean;
  max?: number;
};

// Responsive <img> with width/height set so the layout never jumps, and a blurred
// preview painted behind it until the real photo arrives (no JavaScript needed).
export default function Img({ photo, sizes = "100vw", className = "", priority, max }: Props) {
  const lqip = priority ? null : placeholderUrl(photo);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={imgUrl(photo, 1200)}
      srcSet={srcSet(photo, max)}
      sizes={sizes}
      width={photo.width}
      height={photo.height}
      alt={photo.alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      className={className}
      style={lqip ? { backgroundImage: `url("${lqip}")`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}
      draggable={false}
    />
  );
}
