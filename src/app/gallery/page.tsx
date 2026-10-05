import type { Metadata } from "next";
import { Suspense } from "react";
import ClientGalleryView from "@/components/ClientGalleryView";

// Private galleries live at /gallery/?id=<secret>. Never indexed, never linked from the site.
export const metadata: Metadata = {
  title: "Your gallery",
  robots: { index: false, follow: false },
};

export default function GalleryPage() {
  return (
    <Suspense fallback={<div className="min-h-svh bg-ink" />}>
      <ClientGalleryView />
    </Suspense>
  );
}
