import { createHash } from "node:crypto";

// Talks to the Firestore emulator's REST API. "Bearer owner" bypasses security rules (for seeding
// and checking results); requests without it are treated as an anonymous visitor.

export const PROJECT = "demo-still-and-story";
const HOST = "http://127.0.0.1:8080";
export const DOCS = `${HOST}/v1/projects/${PROJECT}/databases/(default)/documents`;
const OWNER = { Authorization: "Bearer owner" };

export async function emulatorUp(): Promise<boolean> {
  try {
    return (await fetch(`${HOST}/`)).ok;
  } catch {
    return false;
  }
}

export async function resetDb() {
  await fetch(`${HOST}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: "DELETE" });
}

type Json = null | boolean | number | string | Json[] | { [k: string]: Json };
type Value = Record<string, unknown>;

export function toValue(v: Json): Value {
  if (v === null) return { nullValue: null };
  if (typeof v === "object" && !Array.isArray(v) && "timestampValue" in v) return v as Value; // pre-built timestamp
  if (typeof v === "boolean") return { booleanValue: v };
  if (typeof v === "number") return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (typeof v === "string") return { stringValue: v };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(toValue) } };
  return { mapValue: { fields: toFields(v) } };
}

export function toFields(obj: Record<string, Json>) {
  return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, toValue(v)]));
}

function fromValue(v: Value): unknown {
  if ("nullValue" in v) return null;
  if ("booleanValue" in v) return v.booleanValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return v.doubleValue;
  if ("stringValue" in v) return v.stringValue;
  if ("timestampValue" in v) return v.timestampValue;
  if ("arrayValue" in v) return ((v.arrayValue as { values?: Value[] }).values ?? []).map(fromValue);
  if ("mapValue" in v) return fromFields((v.mapValue as { fields?: Record<string, Value> }).fields ?? {});
  return undefined;
}

function fromFields(fields: Record<string, Value>) {
  return Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, fromValue(v)]));
}

/** Write a document as the owner (bypasses rules). */
export async function seed(path: string, data: Record<string, Json>) {
  const res = await fetch(`${DOCS}/${path}`, { method: "PATCH", headers: { ...OWNER, "Content-Type": "application/json" }, body: JSON.stringify({ fields: toFields(data) }) });
  if (!res.ok) throw new Error(`seed ${path}: ${res.status} ${await res.text()}`);
}

/** Read a document as the owner; null if missing. */
export async function read(path: string): Promise<Record<string, unknown> | null> {
  const res = await fetch(`${DOCS}/${path}`, { headers: OWNER });
  if (res.status === 404) return null;
  const json = (await res.json()) as { fields?: Record<string, Value> };
  return fromFields(json.fields ?? {});
}

/** List a collection as the owner. */
export async function list(collection: string): Promise<Record<string, unknown>[]> {
  const json = (await (await fetch(`${DOCS}/${collection}`, { headers: OWNER })).json()) as { documents?: { name: string; fields?: Record<string, Value> }[] };
  return (json.documents ?? []).map((d) => ({ id: d.name.split("/").pop(), ...fromFields(d.fields ?? {}) }));
}

/** An anonymous visitor's request; returns the HTTP status. */
export async function anon(method: "GET" | "PATCH" | "POST" | "DELETE", path: string, body?: unknown): Promise<number> {
  const res = await fetch(path.startsWith("http") ? path : `${DOCS}/${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  return res.status;
}

/** Same hash the site uses for PIN-protected galleries (src/lib/gallery-id.ts). */
export const pinDocId = (token: string, pin: string) => createHash("sha256").update(`${token}:${pin}`).digest("hex").slice(0, 32);

export const photo = (id: number, alt: string): Json => ({ src: `picsum:${id}`, width: 1200, height: 800, alt });

/** A Firestore timestamp value for seeding (e.g. createdAt). */
export const ts = (d = new Date()): Json => ({ timestampValue: d.toISOString() });

/** yyyy-mm-dd, n days from today. */
export function dayFromNow(n: number) {
  const d = new Date(Date.now() + n * 864e5);
  return d.toISOString().slice(0, 10);
}
