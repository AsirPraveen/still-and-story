import { expect, test } from "@playwright/test";
import { DOCS, PROJECT, anon, emulatorUp, pinDocId, resetDb, seed, toFields } from "./helpers";

// Security rules, tested as an anonymous visitor straight against the Firestore API
// (the way an attacker would, bypassing the website).

test.beforeAll(async () => {
  test.skip(!(await emulatorUp()), "Firestore emulator not running — use npm run test:e2e");
});

const patch = (fields: Record<string, never> | Record<string, unknown>) => ({ fields: toFields(fields as never) });
const mask = (...f: string[]) => f.map((x) => `updateMask.fieldPaths=${x}`).join("&");
const COMMIT = `http://127.0.0.1:8080/v1/projects/${PROJECT}/databases/(default)/documents:commit`;

test.beforeEach(async () => {
  await resetDb();
  await seed("site/settings", { name: "Still & Story" });
  await seed("albums/a1", { title: "Album" });
  await seed("inquiries/i1", { name: "Someone", status: "New" });
  await seed("private/config", { deployHook: "https://example.com/hook" });
  await seed("galleries/g1", { title: "G", favourites: [], expiresAt: "", selectionLimit: 2 });
  await seed("galleries/gold", { title: "Old", favourites: [], expiresAt: "2020-01-01" });
  await seed(`galleries/${pinDocId("tok", "4821")}`, { title: "Pin", favourites: [], expiresAt: "" });
});

test("public content is readable, but not writable", async () => {
  expect(await anon("GET", "albums")).toBe(200);
  expect(await anon("GET", "site/settings")).toBe(200);
  expect(await anon("PATCH", `albums/a1?${mask("title")}`, patch({ title: "hacked" }))).toBe(403);
  expect(await anon("PATCH", "posts/spam", patch({ title: "spam" }))).toBe(403);
  expect(await anon("DELETE", "albums/a1")).toBe(403);
});

test("private data stays private", async () => {
  expect(await anon("GET", "inquiries")).toBe(403);
  expect(await anon("GET", "inquiries/i1")).toBe(403);
  expect(await anon("GET", "private/config")).toBe(403);
  expect(await anon("GET", "galleries")).toBe(403); // no listing
});

test("enquiries: only well-formed ones can be created", async () => {
  const good = { name: "A", phone: "1", email: "", shootType: "Weddings", date: "", location: "", budget: "", message: "Hi", status: "New" };
  const create = (fields: Record<string, unknown>) => ({
    writes: [{ update: { name: `projects/${PROJECT}/databases/(default)/documents/inquiries/x${Math.random().toString(36).slice(2)}`, fields: toFields(fields as never) }, updateTransforms: [{ fieldPath: "createdAt", setToServerValue: "REQUEST_TIME" }] }],
  });
  expect(await anon("POST", COMMIT, create(good))).toBe(200);
  expect(await anon("POST", COMMIT, create({ ...good, admin: true }))).toBe(403); // extra field
  expect(await anon("POST", COMMIT, create({ ...good, status: "Booked" }))).toBe(403); // can't pre-book
  expect(await anon("POST", COMMIT, create({ ...good, message: "x".repeat(2001) }))).toBe(403); // too long
  expect(await anon("POST", COMMIT, create({ ...good, name: "" }))).toBe(403); // name required
});

test("galleries: secret link, expiry, PIN, and only picks/notes are editable", async () => {
  expect(await anon("GET", "galleries/g1")).toBe(200);
  expect(await anon("GET", "galleries/gold")).toBe(403); // expired
  expect(await anon("GET", "galleries/tok")).toBe(403); // PIN gallery by link token alone
  expect(await anon("GET", `galleries/${pinDocId("tok", "4821")}`)).toBe(200);
  expect(await anon("GET", `galleries/${pinDocId("tok", "0000")}`)).toBe(403); // wrong PIN

  const fav = (n: number) => patch({ favourites: Array.from({ length: n }, (_, i) => `p${i}`) });
  expect(await anon("PATCH", `galleries/g1?${mask("favourites")}`, fav(2))).toBe(200);
  expect(await anon("PATCH", `galleries/g1?${mask("favourites")}`, fav(3))).toBe(403); // over the limit
  expect(await anon("PATCH", `galleries/g1?${mask("comments")}`, patch({ comments: { p0: "crop" } }))).toBe(200);
  expect(await anon("PATCH", `galleries/g1?${mask("title")}`, patch({ title: "x" }))).toBe(403);
  expect(await anon("PATCH", `galleries/g1?${mask("submittedAt")}`, { fields: { submittedAt: { timestampValue: "2020-01-01T00:00:00Z" } } })).toBe(403); // fake time
  expect(await anon("PATCH", `galleries/gold?${mask("favourites")}`, fav(1))).toBe(403); // expired

  const submit = { writes: [{ update: { name: `projects/${PROJECT}/databases/(default)/documents/galleries/g1`, fields: {} }, updateMask: { fieldPaths: [] }, updateTransforms: [{ fieldPath: "submittedAt", setToServerValue: "REQUEST_TIME" }] }] };
  expect(await anon("POST", COMMIT, submit)).toBe(200);
  expect(await anon("PATCH", `galleries/g1?${mask("favourites")}`, fav(1))).toBe(403); // locked after sending
  void DOCS;
});
