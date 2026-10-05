// Plain config flags with no Firebase imports, so checking them never pulls the SDK into a page.

export const firebaseEnabled = Boolean(process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID);

export const USE_EMULATORS = process.env.NEXT_PUBLIC_USE_EMULATORS === "true";

/** Admin emails shown the admin UI. The real gate is isAdmin() in firestore.rules. */
export const ADMIN_EMAILS = (process.env.NEXT_PUBLIC_ADMIN_EMAILS ?? "")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);
