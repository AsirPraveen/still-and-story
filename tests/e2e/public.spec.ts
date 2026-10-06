import { expect, test } from "@playwright/test";

// The public site: no database needed (pages are built from starter content when Firestore is empty).

test.describe("homepage", () => {
  test("loads with every scene and no script errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/");
    await expect(page).toHaveTitle(/Still & Story/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Light,");
    for (const id of ["#statement", "#work", "#stories", "#films", "#contact-sheet", "#about", "#services", "#enquire"]) {
      await expect(page.locator(id)).toBeAttached();
    }
    await page.waitForTimeout(2500); // let the intro finish
    expect(errors).toEqual([]);
  });

  test("skips the aperture intro on a second visit in the same session", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".intro")).toBeAttached();
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-intro", "seen");
    await expect(page.locator(".intro")).toBeHidden();
  });

  test("hero slideshow has a pause control", async ({ page }) => {
    await page.goto("/");
    const pause = page.getByRole("button", { name: "Pause slideshow" }).first();
    await pause.click();
    await expect(page.getByRole("button", { name: "Play slideshow" }).first()).toBeVisible();
  });

  test("quote estimator adds up and fills in the enquiry", async ({ page }) => {
    await page.goto("/#services");
    await page.getByRole("radio", { name: "Weddings" }).click();
    await page.getByLabel("Drone coverage").check();
    await expect(page.locator("#services [aria-live=polite]")).toHaveText("₹87,000");
    await page.getByRole("button", { name: /Send this to me/ }).click();
    await expect(page.locator("textarea[name=message]")).toHaveValue(/Estimated total: ₹87,000/);
  });

  test("contact sheet filters by category", async ({ page }) => {
    await page.goto("/#contact-sheet");
    await page.getByRole("tab", { name: "Portraits" }).click();
    const frames = page.locator("#contact-sheet ul li");
    await expect(frames.first()).toBeVisible();
    for (const text of await frames.allInnerTexts()) expect(text.toLowerCase()).toContain("portraits");
  });
});

test.describe("albums", () => {
  test("a shared ?photo= link opens the lightbox on that frame and keeps the URL in step", async ({ page }) => {
    await page.goto("/work/hills-and-haze/?photo=3");
    const dialog = page.getByRole("dialog");
    await expect(dialog).toHaveAttribute("aria-label", /photo 3 of/);
    await page.keyboard.press("ArrowRight");
    await expect(page).toHaveURL(/\?photo=4$/);
    await expect(dialog).toHaveAttribute("aria-label", /photo 4 of/);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/hills-and-haze\/$/);
  });

  test("before / after slider moves with the keyboard", async ({ page }) => {
    await page.goto("/work/anika-rohan/");
    const slider = page.getByRole("slider", { name: "Before and after position" });
    await slider.focus();
    await page.keyboard.press("ArrowRight");
    await expect(slider).toHaveAttribute("aria-valuenow", "55");
  });
});

test.describe("journal and city pages", () => {
  test("journal index and a post render with structured data", async ({ page }) => {
    await page.goto("/journal/");
    await page.getByRole("link", { name: /A wedding by the sea/ }).first().click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("A wedding by the sea");
    await expect(page.locator("article h2").first()).toBeVisible();
    const types = await page.locator('script[type="application/ld+json"]').evaluateAll((els) => els.map((e) => JSON.parse(e.textContent || "{}")["@type"]));
    expect(types).toContain("BlogPosting");
  });

  test("city page lists the albums shot there", async ({ page }) => {
    await page.goto("/photography/wedding-photographer-in-chennai/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Wedding photographer in Chennai");
    await expect(page.getByRole("heading", { name: "The Sangeet" })).toBeVisible();
  });
});

test("Tamil toggle translates the interface and is remembered", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /View in Tamil/ }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "ta");
  await expect(page.locator("#work h2")).toHaveText("தேர்ந்தெடுத்த படைப்புகள்");
  await page.reload();
  await expect(page.locator("#work h2")).toHaveText("தேர்ந்தெடுத்த படைப்புகள்");
  await page.getByRole("button", { name: "View in English" }).click();
  await expect(page.locator("#work h2")).toHaveText("Selected work");
});

test.describe("phones", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  test("show the WhatsApp / Book a date bar", async ({ page }) => {
    await page.goto("/");
    const bar = page.locator("div.fixed.bottom-3");
    await expect(bar.getByRole("link", { name: "WhatsApp" })).toHaveAttribute("href", /^https:\/\/wa\.me\//);
    await expect(bar.getByRole("link", { name: "Book a date" })).toBeVisible();
  });
});

test.describe("SEO and errors", () => {
  test("sitemap lists albums, city pages and journal; robots keeps admin out", async ({ request }) => {
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).toContain("/work/anika-rohan/");
    expect(sitemap).toContain("/photography/wedding-photographer-in-chennai/");
    expect(sitemap).toContain("/journal/");
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toContain("Disallow: /admin/");
    expect(robots).toContain("Disallow: /gallery/");
  });

  test("unknown pages show the cinematic 404", async ({ page }) => {
    const res = await page.goto("/no-such-page/");
    expect(res?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("This frame");
  });

  test("admin is installable and not indexed", async ({ page }) => {
    await page.goto("/admin/");
    await expect(page.locator('link[rel="manifest"]')).toHaveAttribute("href", "/admin.webmanifest");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  });
});
