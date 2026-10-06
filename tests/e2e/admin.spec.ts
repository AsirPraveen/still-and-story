import { expect, test, type Page } from "@playwright/test";
import { emulatorUp, list, read, resetDb, seed, ts } from "./helpers";

test.beforeAll(async () => {
  test.skip(!(await emulatorUp()), "Firestore emulator not running — use npm run test:e2e");
});

async function signIn(page: Page, path = "/admin/") {
  await page.goto(path);
  await page.getByRole("button", { name: "Emulator: sign in as test admin" }).click();
  await expect(page.getByRole("link", { name: "Studio admin" })).toBeVisible();
}

test.beforeEach(async () => {
  await resetDb();
});

test("first run: import starter content, edit an album, and see the publish badge count it", async ({ page }) => {
  await signIn(page);
  await page.getByRole("button", { name: "Import starter content" }).click();
  await expect(page.getByRole("status").filter({ hasText: "1 change not live yet" })).toBeVisible();
  expect((await list("albums")).length).toBeGreaterThan(0);

  await page.goto("/admin/albums/?slug=meera-portraits");
  const title = page.getByPlaceholder("Anika + Rohan");
  await expect(title).toHaveValue("Meera");
  await title.fill("Meera, in late light");
  await page.getByRole("button", { name: "Save album" }).click();
  await expect(page.getByRole("status").filter({ hasText: "2 changes not live yet" })).toBeVisible();
  expect((await read("albums/meera-portraits"))?.title).toBe("Meera, in late light");
});

test("enquiry inbox: mark booked with an advance payment link", async ({ page }) => {
  await seed("inquiries/e1", { name: "Priya Rao", phone: "919000000002", email: "", shootType: "Weddings", date: "2027-02-14", location: "Chennai", budget: "", message: "Hello", status: "New", createdAt: ts() });
  await signIn(page, "/admin/enquiries/");
  await page.getByRole("button", { name: /Priya Rao/ }).click();
  await page.getByLabel("Advance amount in rupees").fill("25000");
  await page.getByLabel("Payment link").fill("https://rzp.io/l/test123");
  await page.getByLabel("Payment link").blur();
  await expect(page.getByRole("link", { name: "Send payment link on WhatsApp" })).toHaveAttribute("href", /rzp\.io%2Fl%2Ftest123/);
  await page.getByLabel("Advance received").check();
  await expect.poll(async () => (await read("inquiries/e1"))?.status).toBe("Booked");
  expect(await read("inquiries/e1")).toMatchObject({ advance: 25000, paymentLink: "https://rzp.io/l/test123", paid: true });
});

test("journal posts are saved under their slug", async ({ page }) => {
  await signIn(page, "/admin/journal/");
  await page.getByRole("button", { name: "+ Add" }).click();
  await page.getByPlaceholder("A wedding by the sea: Anika and Rohan in Mahabalipuram").fill("Golden Hour at Marina Beach!");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect.poll(async () => (await read("posts/golden-hour-at-marina-beach"))?.title).toBe("Golden Hour at Marina Beach!");
});

test("signed-out visitors only see the sign-in screen", async ({ page }) => {
  await page.goto("/admin/enquiries/");
  await expect(page.getByRole("button", { name: "Sign in with Google" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Enquiries" })).toHaveCount(0);
});
