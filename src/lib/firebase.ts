import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { connectFirestoreEmulator, getFirestore, type Firestore } from "firebase/firestore";
import { connectAuthEmulator, getAuth, type Auth } from "firebase/auth";

// Firebase web config is public by design; security comes from firestore.rules.
const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const USE_EMULATORS = process.env.NEXT_PUBLIC_USE_EMULATORS === "true";

export const firebaseEnabled = Boolean(config.projectId);

let app: FirebaseApp | undefined;
let db: Firestore | undefined;
let auth: Auth | undefined;

function ensureApp(): FirebaseApp {
  if (!firebaseEnabled) throw new Error("Firebase is not configured (NEXT_PUBLIC_FIREBASE_PROJECT_ID is empty).");
  if (!app) app = getApps().length ? getApp() : initializeApp({ ...config, apiKey: config.apiKey || "demo-key" });
  return app;
}

export function getDb(): Firestore {
  if (!db) {
    db = getFirestore(ensureApp());
    if (USE_EMULATORS) connectFirestoreEmulator(db, "127.0.0.1", 8080);
  }
  return db;
}

export function getAuthClient(): Auth {
  if (!auth) {
    auth = getAuth(ensureApp());
    if (USE_EMULATORS) connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  }
  return auth;
}

/** Admin emails shown the admin UI. The real gate is isAdmin() in firestore.rules. */
export const ADMIN_EMAILS = (process.env.NEXT_PUBLIC_ADMIN_EMAILS ?? "")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);
