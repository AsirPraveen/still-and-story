import { getContent } from "@/lib/content";

// Lets the photographer "Add to Home Screen" so the admin opens like an app.
export const dynamic = "force-static";

export async function GET() {
  const { settings } = await getContent();
  const manifest = {
    name: `${settings.name} — Studio admin`,
    short_name: "Studio",
    description: "Manage the website, enquiries and client galleries.",
    id: "/admin/",
    start_url: "/admin/",
    scope: "/admin/",
    display: "standalone",
    background_color: "#0b0a09",
    theme_color: "#0b0a09",
    icons: [
      { src: "/admin-icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/admin-icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/admin-icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Enquiries", url: "/admin/enquiries/" },
      { name: "New client gallery", url: "/admin/galleries/?new=1" },
      { name: "Availability", url: "/admin/availability/" },
    ],
  };
  return new Response(JSON.stringify(manifest, null, 2), { headers: { "Content-Type": "application/manifest+json" } });
}
