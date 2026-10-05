import { connectAuthEmulator, getAuth, type Auth } from "firebase/auth";
import { ensureApp } from "./firebase";
import { USE_EMULATORS } from "./env";

// Admin-only: kept out of firebase.ts so public pages never download the auth SDK.
let auth: Auth | undefined;

export function getAuthClient(): Auth {
  if (!auth) {
    auth = getAuth(ensureApp());
    if (USE_EMULATORS) connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  }
  return auth;
}
