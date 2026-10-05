import type { Photo } from "@/content/types";
import { imgUrl, srcSet } from "@/lib/img";

type Props = {
  photo: Photo;
  sizes?: string;
  className?: string;
  priority?: boolean;
  max?: number;
};

// Responsive <img> with width/height set so the layout never jumps.
export default function Img({ photo, sizes = "100vw", className = "", priority, max }: Props) {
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
      draggable={false}
    />
  );
}
