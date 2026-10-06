// npm run test:e2e — end-to-end tests against the Firebase emulators.
// 1. Copies firestore.rules to tests/.firestore.e2e.rules with the test admin (owner@example.com),
//    so the real rules never need a test account in them.
// 2. Starts the Auth + Firestore emulators and, inside them, builds the site into .e2e-out
//    and runs Playwright (scripts/e2e-run.mjs). Extra args are passed to Playwright.
import { readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

const rules = readFileSync("firestore.rules", "utf8");
const pattern = /(request\.auth\.token\.email\.lower\(\) in )\[[^\]]*\]/;
if (!pattern.test(rules)) {
  console.error("[e2e] Couldn't find the admin email list in firestore.rules (isAdmin).");
  process.exit(1);
}
writeFileSync("tests/.firestore.e2e.rules", rules.replace(pattern, "$1['owner@example.com']"));

const node = `"${process.execPath}"`;
const inner = [node, "scripts/e2e-run.mjs", ...process.argv.slice(2)].join(" ");
const result = spawnSync(
  process.execPath,
  ["node_modules/firebase-tools/lib/bin/firebase.js", "emulators:exec", "--config", "firebase.e2e.json", "--project", "demo-still-and-story", "--only", "auth,firestore", inner],
  { stdio: "inherit" },
);
process.exit(result.status ?? 1);
