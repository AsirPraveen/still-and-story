import "server-only";
import { collection, doc, getDoc, getDocs } from "firebase/firestore";
import type { Album, Content, Film, Service, Settings, Testimonial } from "@/content/types";
import { localContent } from "@/content/site";
import { firebaseEnabled, getDb } from "./firebase";

// Build-time content. With Firebase configured, pages are generated from Firestore
// (the admin's "Publish" button triggers a rebuild); otherwise the local starter content is used.

const byOrder = <T extends { order?: number }>(a: T, b: T) => (a.order ?? 0) - (b.order ?? 0);

async function fromFirestore(): Promise<Content | null> {
  const db = getDb();
  const settingsSnap = await getDoc(doc(db, "site", "settings"));
  if (!settingsSnap.exists()) return null; // nothing imported yet
  const list = async <T>(name: string) =>
    (await getDocs(collection(db, name))).docs.map((d) => ({ id: d.id, ...d.data() }) as T);
  const [albums, films, testimonials, services] = await Promise.all([
    list<Album>("albums"),
    list<Film>("films"),
    list<Testimonial>("testimonials"),
    list<Service>("services"),
  ]);
  return {
    settings: { ...localContent.settings, ...(settingsSnap.data() as Settings) },
    albums: albums.filter((a) => a.published !== false && a.photos?.length).sort(byOrder),
    films: films.sort(byOrder),
    testimonials: testimonials.sort(byOrder),
    services: services.sort(byOrder),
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
