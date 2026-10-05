import { ImageResponse } from "next/og";

/** Home-screen icon for the installable admin: the aperture ring on the darkroom tile. */
export function appIcon(size: number) {
  const ring = Math.round(size * 0.56);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#0b0a09" }}>
        <div
          style={{
            width: ring,
            height: ring,
            borderRadius: "50%",
            border: `${Math.round(size * 0.045)}px solid #d29b5b`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div style={{ width: Math.round(size * 0.1), height: Math.round(size * 0.1), borderRadius: "50%", background: "#efe9df" }} />
        </div>
      </div>
    ),
    { width: size, height: size },
  );
}
