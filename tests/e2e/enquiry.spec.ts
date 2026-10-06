import { expect, test } from "@playwright/test";
import { dayFromNow, emulatorUp, list, resetDb, seed } from "./helpers";

test.beforeAll(async () => {
  test.skip(!(await emulatorUp()), "Firestore emulator not running — use npm run test:e2e");
});

test.beforeEach(async () => {
  await resetDb();
});

test("a visitor's enquiry lands in the inbox, and booked dates are flagged", async ({ page }) => {
  const booked = dayFromNow(60);
  await seed(`blockedDates/${booked}`, { date: booked, note: "Wedding" });

  await page.goto("/#enquire");
  const form = page.locator("#enquire form");
  await form.getByLabel("Your name *").fill("Test Couple");
  await form.getByLabel("Phone / WhatsApp *").fill("+91 90000 00001");
  await form.getByLabel("Date").fill(booked);
  await expect(form.getByRole("status")).toContainText("already booked");
  await form.getByLabel("Date").fill(dayFromNow(61));
  await expect(form.getByRole("status")).toContainText("that date is open");
  await form.getByLabel("Location").fill("Chennai");
  await form.getByLabel(/I agree to be contacted/).check();
  await form.getByRole("button", { name: "Send enquiry" }).click();

  await expect(page.getByText(/Thank you, Test\. I'll write back within a day\./)).toBeVisible();
  const inbox = await list("inquiries");
  expect(inbox).toHaveLength(1);
  expect(inbox[0]).toMatchObject({ name: "Test Couple", location: "Chennai", status: "New", date: dayFromNow(61) });
});
