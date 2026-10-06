// Runs inside `firebase emulators:exec` (see scripts/e2e.mjs): build the site pointed at the
// emulators into .e2e-out, then run Playwright. Set E2E_SKIP_BUILD=1 to reuse the last build.
import { spawnSync } from "node:child_process";

const env = {
  ...process.env,
  NEXT_DIST_DIR: ".e2e-out",
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: "demo-still-and-story",
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: "demo-still-and-story.firebaseapp.com",
  NEXT_PUBLIC_USE_EMULATORS: "true",
  NEXT_PUBLIC_ADMIN_EMAILS: "owner@example.com",
  // Never send real emails or analytics from tests, whatever .env.local says.
  NEXT_PUBLIC_WEB3FORMS_KEY: "",
  NEXT_PUBLIC_UMAMI_WEBSITE_ID: "",
  NEXT_PUBLIC_GA_ID: "",
  NEXT_PUBLIC_RECAPTCHA_SITE_KEY: "",
};

function run(args) {
  const r = spawnSync(process.execPath, args, { stdio: "inherit", env });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

if (!process.env.E2E_SKIP_BUILD) {
  run(["node_modules/next/dist/bin/next", "build"]);
  run(["scripts/fix-export.mjs"]);
}
run(["node_modules/@playwright/test/cli.js", "test", ...process.argv.slice(2)]);
