"use client";

import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import { getDb } from "./firebase";
import { blockedDates as starterBlocked, localContent } from "@/content/site";
import type { Settings } from "@/content/types";

// Firestore rejects `undefined`: drop those keys from plain objects and arrays, but leave
// Firestore values (serverTimestamp(), increment(), Timestamps) untouched.
function clean<T>(v: T): T {
  if (Array.isArray(v)) return v.filter((x) => x !== undefined).map(clean) as T;
  if (v && typeof v === "object" && Object.getPrototypeOf(v) === Object.prototype) {
    return Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined).map(([k, x]) => [k, clean(x)])) as T;
  }
  return v;
}

// Collections that only reach the live site after Publish (everything else is live instantly).
const PUBLISHED = new Set(["site", "albums", "films", "testimonials", "services", "posts", "cities"]);

/** Count an edit that is waiting for Publish (drives the "changes not live" badge). */
async function markEdited(name: string) {
  if (!PUBLISHED.has(name)) return;
  await setDoc(doc(getDb(), "private", "config"), { pendingEdits: increment(1), lastEditAt: serverTimestamp() }, { merge: true });
}

export type WithId<T> = T & { id: string };

export async function listCol<T>(name: string, sort: "order" | "createdAt" = "order"): Promise<WithId<T>[]> {
  const db = getDb();
  const snap =
    sort === "createdAt"
      ? await getDocs(query(collection(db, name), orderBy("createdAt", "desc")))
      : await getDocs(collection(db, name));
  const rows = snap.docs.map((d) => ({ ...(d.data() as T), id: d.id }));
  if (sort === "order") rows.sort((a, b) => ((a as { order?: number }).order ?? 0) - ((b as { order?: number }).order ?? 0));
  return rows;
}

export async function getOne<T>(name: string, id: string): Promise<T | null> {
  const snap = await getDoc(doc(getDb(), name, id));
  return snap.exists() ? (snap.data() as T) : null;
}

export async function saveOne(name: string, id: string, data: object) {
  const { id: _drop, ...rest } = data as { id?: string };
  void _drop;
  await setDoc(doc(getDb(), name, id), clean(rest));
  await markEdited(name);
}

export async function patchOne(name: string, id: string, data: object) {
  await updateDoc(doc(getDb(), name, id), clean(data) as Record<string, unknown>);
  await markEdited(name);
}

export async function removeOne(name: string, id: string) {
  await deleteDoc(doc(getDb(), name, id));
  await markEdited(name);
}

/** Persist a new order after drag/arrow reordering. */
export async function saveOrder(name: string, ids: string[]) {
  const batch = writeBatch(getDb());
  ids.forEach((id, i) => batch.update(doc(getDb(), name, id), { order: i }));
  await batch.commit();
  await markEdited(name);
}

export const newId = () => doc(collection(getDb(), "_")).id;

/** Long unguessable token for client gallery links. */
export function secretToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(18));
  return Array.from(bytes, (b) => b.toString(36).padStart(2, "0")).join("").slice(0, 28);
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 60);
}

export const getSettings = () => getOne<Settings>("site", "settings");
export const saveSettings = (s: Settings) => saveOne("site", "settings", s);

export async function isEmpty(): Promise<boolean> {
  return !(await getSettings());
}

/** First-run: copy the starter content into Firestore so the admin has something to edit. */
export async function importStarter() {
  const db = getDb();
  const batch = writeBatch(db);
  batch.set(doc(db, "site", "settings"), clean(localContent.settings));
  localContent.albums.forEach((a, i) => batch.set(doc(db, "albums", a.slug), clean({ ...a, order: i })));
  localContent.films.forEach((f, i) => batch.set(doc(collection(db, "films")), clean({ ...f, order: i })));
  localContent.testimonials.forEach((t, i) => batch.set(doc(collection(db, "testimonials")), clean({ ...t, order: i })));
  localContent.services.forEach((s, i) => batch.set(doc(collection(db, "services")), clean({ ...s, order: i })));
  starterBlocked.forEach((b) => batch.set(doc(db, "blockedDates", b.date), clean(b)));
  localContent.posts.forEach((p) => batch.set(doc(db, "posts", p.slug), clean(p)));
  localContent.cities.forEach((c) => batch.set(doc(db, "cities", c.slug), clean(c)));
  await batch.commit();
  await markEdited("site");
}

/** Everything the admin manages, as one JSON file (Firestore's own export needs the paid plan). */
export async function exportAll(): Promise<Blob> {
  const names = ["albums", "films", "testimonials", "services", "posts", "cities", "blockedDates", "inquiries", "galleries"];
  const out: Record<string, unknown> = { exportedAt: new Date().toISOString(), settings: await getSettings() };
  for (const n of names) out[n] = (await getDocs(collection(getDb(), n))).docs.map((d) => ({ id: d.id, ...d.data() }));
  return new Blob([JSON.stringify(out, null, 2)], { type: "application/json" });
}

export type PrivateConfig = {
  /** Firebase Hosting: the Publish button runs .github/workflows/deploy.yml through GitHub's API. */
  githubRepo?: string; // "owner/repo"
  githubToken?: string; // fine-grained token, this repo only, Actions: read & write
  githubBranch?: string; // default "main"
  /** Other hosts (Cloudflare Pages, Netlify): a deploy hook URL instead. */
  deployHook?: string;
  pendingEdits?: number;
  lastEditAt?: { seconds: number } | null;
  lastPublishAt?: { seconds: number } | null;
};

export const getPrivateConfig = () => getOne<PrivateConfig>("private", "config");
export const savePrivateConfig = (c: PrivateConfig) => setDoc(doc(getDb(), "private", "config"), clean(c), { merge: true });

/** Live view of the publish state for the admin header badge. */
export function watchPublishState(cb: (c: PrivateConfig) => void): () => void {
  return onSnapshot(doc(getDb(), "private", "config"), (snap) => cb((snap.data() as PrivateConfig) ?? {}), () => cb({}));
}

/** Rebuild the static site from Firestore and deploy it. */
export async function publishSite(): Promise<"sent" | "no-hook"> {
  const cfg = await getPrivateConfig();
  if (cfg?.githubRepo && cfg.githubToken) {
    // Firebase Hosting has no deploy hooks, so start the GitHub Actions deploy workflow instead.
    const res = await fetch(`https://api.github.com/repos/${cfg.githubRepo.trim()}/actions/workflows/deploy.yml/dispatches`, {
      method: "POST",
      headers: { Authorization: `Bearer ${cfg.githubToken.trim()}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" },
      body: JSON.stringify({ ref: cfg.githubBranch?.trim() || "main" }),
    });
    if (res.status !== 204) {
      const why =
        res.status === 401
          ? "the GitHub token is wrong or expired — make a new one (Settings → Publishing)"
          : res.status === 403 || res.status === 404
            ? "the token can't run workflows on that repository — check the repo name and that the token has Actions: Read and write"
            : `GitHub answered ${res.status}`;
      throw new Error(`Publish failed: ${why}.`);
    }
  } else if (cfg?.deployHook) {
    // Deploy hooks don't send CORS headers; a no-cors POST still reaches them.
    await fetch(cfg.deployHook, { method: "POST", mode: "no-cors" });
  } else {
    return "no-hook";
  }
  await setDoc(doc(getDb(), "private", "config"), { lastPublishAt: serverTimestamp(), pendingEdits: 0 }, { merge: true });
  return "sent";
}
