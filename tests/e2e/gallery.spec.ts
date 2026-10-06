import { expect, test } from "@playwright/test";
import { emulatorUp, photo, pinDocId, read, resetDb, seed } from "./helpers";

test.beforeAll(async () => {
  test.skip(!(await emulatorUp()), "Firestore emulator not running — use npm run test:e2e");
});

test.beforeEach(async () => {
  await resetDb();
});

const base = {
  clientName: "Anika",
  favourites: [],
  allowDownload: true,
  expiresAt: "",
  photos: [photo(1011, "Shore"), photo(1016, "Mehendi"), photo(1019, "First look")],
};

test("album proofing: pick up to the limit, leave a note, send, and picks lock", async ({ page }) => {
  await seed("galleries/proof1", { ...base, title: "Anika + Rohan", linkToken: "proof1", pin: "", selectionLimit: 2 });
  await page.goto("/gallery/?id=proof1");
  await expect(page.getByText("Pick your album photos: 0 / 2")).toBeVisible();

  const pick = page.getByRole("button", { name: "Add to picks" });
  await pick.nth(0).click();
  await expect(page.getByText("Pick your album photos: 1 / 2")).toBeVisible();
  await pick.nth(0).click(); // the next un-picked photo
  await expect(page.getByText("Pick your album photos: 2 / 2")).toBeVisible();
  await pick.nth(0).click(); // third: over the limit
  await expect(page.getByRole("status")).toContainText("You've picked 2");

  await page.getByRole("button", { name: "Add a note" }).first().click();
  await page.getByRole("textbox", { name: "Note for this photo" }).fill("Use this as the cover");
  await page.getByRole("button", { name: "Save note" }).click();

  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Send my selection" }).click();
  await expect(page.getByText(/Selection sent on .*: 2 photos/)).toBeVisible();

  const saved = await read("galleries/proof1");
  expect(saved?.favourites).toHaveLength(2);
  expect(Object.values(saved?.comments as Record<string, string>)).toContain("Use this as the cover");
  expect(saved?.submittedAt).toBeTruthy();

  await page.reload();
  await expect(page.getByRole("button", { name: "Remove from picks" }).first()).toBeDisabled();
});

test("PIN-protected gallery: wrong PIN refused, right PIN opens and is remembered", async ({ page }) => {
  await seed(`galleries/${pinDocId("tok123", "4821")}`, { ...base, title: "Private Wedding", linkToken: "tok123", pin: "4821", selectionLimit: 0 });
  await page.goto("/gallery/?id=tok123&pin=1");
  await page.getByLabel("Gallery PIN").fill("1111");
  await page.getByRole("button", { name: "Open gallery" }).click();
  await expect(page.getByText("That PIN didn't work")).toBeVisible();

  await page.getByLabel("Gallery PIN").fill("4821");
  await page.getByRole("button", { name: "Open gallery" }).click();
  await expect(page.getByRole("heading", { name: "Private Wedding" })).toBeVisible();

  await page.reload();
  await expect(page.getByRole("heading", { name: "Private Wedding" })).toBeVisible();
});

test("an expired gallery shows the closed message", async ({ page }) => {
  await seed("galleries/old1", { ...base, title: "Old", linkToken: "old1", pin: "", expiresAt: "2020-01-01" });
  await page.goto("/gallery/?id=old1");
  await expect(page.getByText("This gallery has closed")).toBeVisible();
});
