import { ImageResponse } from "next/og";
import { getContent } from "@/lib/content";

// The share card shown when the site link is posted on WhatsApp, Instagram or Facebook.
export const dynamic = "force-static";
export const alt = "Still & Story";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OgImage() {
  const { settings } = await getContent();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#0b0a09",
          color: "#efe9df",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 22, letterSpacing: 6, color: "#8c857b" }}>
          <div style={{ width: 48, height: 2, background: "#d29b5b" }} />
          PHOTOGRAPHY · FILMS · STORIES
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 150, lineHeight: 0.9, letterSpacing: -4 }}>{settings.name}</div>
          <div style={{ fontSize: 44, marginTop: 24, color: "#d29b5b" }}>{settings.tagline}</div>
        </div>
        <div style={{ display: "flex", fontSize: 24, color: "#8c857b" }}>{`${settings.photographer} · ${settings.city}, India`}</div>
      </div>
    ),
    size,
  );
}
