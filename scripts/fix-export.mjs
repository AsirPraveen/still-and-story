// Post-build fix for Next 16 static export: the router prefetches segment payloads at dotted
// paths ("__next.!KHNpdGUp.__PAGE__.txt") but the export writes them into folders
// ("__next.!KHNpdGUp/__PAGE__.txt"), so static hosts answer 404. Copy each to its dotted name.
import { copyFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

// Same folder the build wrote to: NEXT_DIST_DIR for test builds, otherwise out/.
const OUT = new URL(`../${process.env.NEXT_DIST_DIR || "out"}/`, import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
let copied = 0;

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (!statSync(p).isDirectory()) continue;
    if (name.startsWith("__next.")) flatten(dir, p);
    else walk(p);
  }
}

function flatten(parent, segDir) {
  const stack = [segDir];
  while (stack.length) {
    const d = stack.pop();
    for (const name of readdirSync(d)) {
      const p = join(d, name);
      if (statSync(p).isDirectory()) stack.push(p);
      else if (name.endsWith(".txt")) {
        const dotted = relative(parent, p).split(sep).join(".");
        copyFileSync(p, join(parent, dotted));
        copied++;
      }
    }
  }
}

walk(decodeURIComponent(OUT));
console.log(`[fix-export] ${copied} segment payloads copied to their dotted names`);
