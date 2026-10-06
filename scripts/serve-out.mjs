// Serves the static export like a static host would (Cloudflare Pages): /path/ -> /path/index.html,
// unknown paths -> 404.html, gzip for text. Used by `npm run preview` and the end-to-end tests.
//   PORT (default 4173) · OUT_DIR (default "out")
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, resolve } from "node:path";
import { createGzip } from "node:zlib";

const root = resolve(process.env.OUT_DIR || "out");
const port = Number(process.env.PORT || 4173);
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml",
  ".woff2": "font/woff2",
};

if (!existsSync(root)) {
  console.error(`[serve] ${root} doesn't exist — run the build first.`);
  process.exit(1);
}

createServer((req, res) => {
  let path = decodeURIComponent((req.url || "/").split("?")[0]);
  if (path.endsWith("/")) path += "index.html";
  let file = join(root, path);
  if (!file.startsWith(root)) return res.writeHead(403).end();
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  if (!existsSync(file)) {
    res.writeHead(404, { "Content-Type": TYPES[".html"] });
    return createReadStream(join(root, "404.html")).pipe(res);
  }
  const type = TYPES[extname(file)] || (path.endsWith("opengraph-image") ? "image/png" : "application/octet-stream");
  const gzip = /text|javascript|json|xml|svg/.test(type) && /gzip/.test(req.headers["accept-encoding"] || "");
  res.writeHead(200, { "Content-Type": type, ...(gzip ? { "Content-Encoding": "gzip" } : {}) });
  const stream = createReadStream(file);
  (gzip ? stream.pipe(createGzip()) : stream).pipe(res);
}).listen(port, () => console.log(`[serve] ${root} on http://localhost:${port}`));
