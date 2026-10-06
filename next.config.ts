import type { NextConfig } from "next";

// Static export: `npm run build` writes plain HTML/CSS/JS to /out,
// which Cloudflare Pages (or Firebase Hosting) serves for free.
// End-to-end tests build into a separate folder (NEXT_DIST_DIR) so they never overwrite /out.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  ...(process.env.NEXT_DIST_DIR ? { distDir: process.env.NEXT_DIST_DIR } : {}),
};

export default nextConfig;
