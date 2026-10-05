import "server-only";
import type { Album, CityPage, Content, Film, Post, Service, Settings, Testimonial } from "@/content/types";
import { localContent } from "@/content/site";
import { firebaseEnabled } from "./env";

// Build-time content. With Firebase configured, pages are generated from Firestore
// (the admin's "Publish" button triggers a rebuild); otherwise the local starter content is used.
//
// Two ways to read:
// - Admin SDK, when FIREBASE_SERVICE_ACCOUNT (a service-account JSON, build-only secret) is set.
//   It bypasses App Check, so App Check enforcement can be switched on for Firestore.
// - The public web SDK otherwise (fine while App Check is not enforced).

type Reader = {
  settings(): Promise<Settings | null>;
  list<T>(name: string): Promise<T[]>;
};

async function adminReader(): Promise<Reader> {
  const { cert, getApps, initializeApp } = await import("firebase-admin/app");
  const { getFirestore } = await import("firebase-admin/firestore");
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const sa = process.env.FIREBASE_SERVICE_ACCOUNT;
  const app = getApps()[0] ?? initializeApp(sa ? { credential: cert(JSON.parse(sa)), projectId } : { projectId });
  const db = getFirestore(app);
  return {
    async settings() {
      const snap = await db.doc("site/settings").get();
      return snap.exists ? (snap.data() as Settings) : null;
    },
    async list<T>(name: string) {
      return (await db.collection(name).get()).docs.map((d) => ({ id: d.id, ...d.data() }) as T);
    },
  };
}

async function webReader(): Promise<Reader> {
  const { collection, doc, getDoc, getDocs } = await import("firebase/firestore");
  const { getDb } = await import("./firebase");
  const db = getDb();
  return {
    async settings() {
      const snap = await getDoc(doc(db, "site", "settings"));
      return snap.exists() ? (snap.data() as Settings) : null;
    },
    async list<T>(name: string) {
      return (await getDocs(collection(db, name))).docs.map((d) => ({ id: d.id, ...d.data() }) as T);
    },
  };
}

const byOrder = <T extends { order?: number }>(a: T, b: T) => (a.order ?? 0) - (b.order ?? 0);

async function fromFirestore(): Promise<Content | null> {
  const useAdmin = Boolean(process.env.FIREBASE_SERVICE_ACCOUNT || process.env.FIRESTORE_EMULATOR_HOST);
  const r = useAdmin ? await adminReader() : await webReader();
  const settings = await r.settings();
  if (!settings) return null; // nothing imported yet
  const [albums, films, testimonials, services, posts, cities] = await Promise.all([
    r.list<Album>("albums"),
    r.list<Film>("films"),
    r.list<Testimonial>("testimonials"),
    r.list<Service>("services"),
    r.list<Post & { id: string }>("posts"),
    r.list<CityPage & { id: string }>("cities"),
  ]);
  return {
    settings: { ...localContent.settings, ...settings },
    albums: albums.filter((a) => a.published !== false && a.photos?.length).sort(byOrder),
    films: films.sort(byOrder),
    testimonials: testimonials.sort(byOrder),
    services: services.sort(byOrder),
    // Journal posts and city pages are keyed by their slug (the document ID).
    posts: posts
      .map((p) => ({ ...p, slug: p.id }))
      .filter((p) => p.published !== false)
      .sort((a, b) => b.date.localeCompare(a.date)),
    cities: cities.map((c) => ({ ...c, slug: c.id })).filter((c) => c.published !== false),
  };
}

let cached: Promise<Content> | undefined;

async function load(): Promise<Content> {
  if (!firebaseEnabled) return localContent;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    // Never let an unreachable database hang the build.
    const timeout = new Promise<never>((_, rej) => (timer = setTimeout(() => rej(new Error("timed out")), 15000)));
    return (await Promise.race([fromFirestore(), timeout])) ?? localContent;
  } catch (err) {
    console.warn("[content] Firestore unavailable, using local content:", (err as Error).message);
    return localContent;
  } finally {
    clearTimeout(timer);
  }
}

export function getContent(): Promise<Content> {
  // In development, re-read on every request so admin edits show up on refresh.
  if (process.env.NODE_ENV === "development") return load();
  return (cached ??= load());
}
