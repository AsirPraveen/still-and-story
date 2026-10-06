import { defineConfig, devices } from "@playwright/test";

// Run with `npm run test:e2e` (builds into .e2e-out and starts the Firebase emulators).
// Locally the tests use your installed Chrome; CI installs Playwright's Chromium.
const CI = Boolean(process.env.CI);

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: false,
  workers: 1, // tests share one emulator database
  retries: CI ? 1 : 0,
  timeout: 45_000,
  expect: { timeout: 10_000 },
  reporter: CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: "http://localhost:4173",
    trace: "retain-on-failure",
  },
  webServer: {
    command: "node scripts/serve-out.mjs",
    url: "http://localhost:4173",
    reuseExistingServer: false,
    env: { OUT_DIR: process.env.OUT_DIR || ".e2e-out", PORT: "4173" },
  },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], ...(CI ? {} : { channel: "chrome" }) },
    },
  ],
});
