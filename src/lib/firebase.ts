import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { connectFirestoreEmulator, getFirestore, type Firestore } from "firebase/firestore";
import { initializeAppCheck, ReCaptchaV3Provider } from "firebase/app-check";
import { firebaseEnabled, USE_EMULATORS } from "./env";

// Firebase web config is public by design; security comes from firestore.rules (+ App Check).
// Public pages import this lazily, only when a visitor actually needs the database.
const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const RECAPTCHA_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;

let app: FirebaseApp | undefined;
let db: Firestore | undefined;

export function ensureApp(): FirebaseApp {
  if (!firebaseEnabled) throw new Error("Firebase is not configured (NEXT_PUBLIC_FIREBASE_PROJECT_ID is empty).");
  if (!app) {
    app = getApps().length ? getApp() : initializeApp({ ...config, apiKey: config.apiKey || "demo-key" });
    // App Check proves requests come from this website, not a script hammering the database.
    // Browser only; the build reads with the Admin SDK instead (see content.ts).
    if (typeof window !== "undefined" && RECAPTCHA_KEY && !USE_EMULATORS) {
      initializeAppCheck(app, { provider: new ReCaptchaV3Provider(RECAPTCHA_KEY), isTokenAutoRefreshEnabled: true });
    }
  }
  return app;
}

export function getDb(): Firestore {
  if (!db) {
    db = getFirestore(ensureApp());
    if (USE_EMULATORS) connectFirestoreEmulator(db, "127.0.0.1", 8080);
  }
  return db;
}
