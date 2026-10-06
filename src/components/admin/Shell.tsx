"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { GoogleAuthProvider, onAuthStateChanged, signInWithCredential, signInWithPopup, signInWithRedirect, signOut, type User } from "firebase/auth";
import { ADMIN_EMAILS, firebaseEnabled } from "@/lib/env";
import { getAuthClient } from "@/lib/firebase-auth";
import { publishSite, watchPublishState, type PrivateConfig } from "@/lib/admin-db";
import { Button, ToastProvider, useToast } from "./ui";

const EMULATORS = process.env.NEXT_PUBLIC_USE_EMULATORS === "true";

const NAV = [
  { href: "/admin/", label: "Dashboard" },
  { href: "/admin/enquiries/", label: "Enquiries" },
  { href: "/admin/albums/", label: "Albums" },
  { href: "/admin/films/", label: "Films" },
  { href: "/admin/testimonials/", label: "Testimonials" },
  { href: "/admin/services/", label: "Services & prices" },
  { href: "/admin/galleries/", label: "Client galleries" },
  { href: "/admin/journal/", label: "Journal" },
  { href: "/admin/cities/", label: "City pages" },
  { href: "/admin/availability/", label: "Availability" },
  { href: "/admin/settings/", label: "Settings" },
];

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh items-center justify-center bg-ink px-4">
      <div className="w-full max-w-md rounded-lg border border-line bg-ink-2 p-8 text-center">{children}</div>
    </div>
  );
}

function PublishButton() {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [state, setState] = useState<PrivateConfig | null>(null);

  // Live count of saved edits that aren't on the public site yet.
  useEffect(() => watchPublishState(setState), []);
  const pending = state?.pendingEdits ?? 0;

  return (
    <div className="flex items-center gap-3">
      {state && (
        <span className={`hidden items-center gap-2 text-xs sm:flex ${pending ? "text-accent" : "text-smoke"}`} role="status">
          <span className={`h-2 w-2 rounded-full ${pending ? "animate-pulse bg-accent" : "bg-emerald-400/70"}`} />
          {pending ? `${pending} change${pending === 1 ? "" : "s"} not live yet` : "Everything is live"}
        </span>
      )}
      <Button
        kind={pending ? "primary" : "ghost"}
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          try {
            const r = await publishSite();
            toast(r === "sent" ? "Publishing — the live site updates in about 3 minutes" : "Set up publishing in Settings → Publishing first", r === "sent" ? "ok" : "error");
          } catch (e) {
            toast((e as Error).message, "error");
          } finally {
            setBusy(false);
          }
        }}
      >
        {busy ? "Publishing…" : pending ? `Publish ${pending}` : "Publish site"}
      </Button>
    </div>
  );
}

function Frame({ user, children }: { user: User; children: React.ReactNode }) {
  const path = usePathname();
  const [menu, setMenu] = useState(false);
  const active = (href: string) => (href === "/admin/" ? path === "/admin" || path === "/admin/" : path.startsWith(href.slice(0, -1)));

  return (
    <div className="min-h-svh bg-ink text-paper">
      <header className="sticky top-0 z-40 flex items-center justify-between gap-3 border-b border-line bg-ink/95 px-4 py-3 backdrop-blur md:px-6">
        <div className="flex items-center gap-3">
          <button type="button" className="rounded-md border border-line px-3 py-2 text-sm md:hidden" onClick={() => setMenu((m) => !m)} aria-expanded={menu}>
            Menu
          </button>
          <Link href="/admin/" className="font-display text-lg">
            Studio admin
          </Link>
        </div>
        <div className="flex items-center gap-2">
          <a href="/" target="_blank" rel="noopener" className="hidden rounded-md border border-line px-3 py-2 text-sm hover:border-paper/40 sm:inline-block">
            View site ↗
          </a>
          <PublishButton />
        </div>
      </header>

      <div className="mx-auto flex max-w-[1400px]">
        <nav
          aria-label="Admin"
          className={`${menu ? "block" : "hidden"} fixed inset-x-0 top-[61px] z-30 border-b border-line bg-ink p-4 md:sticky md:top-[61px] md:block md:h-[calc(100svh-61px)] md:w-60 md:shrink-0 md:border-b-0 md:border-r`}
        >
          <ul className="space-y-1">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  onClick={() => setMenu(false)}
                  className={`block rounded-md px-3 py-2 text-sm transition-colors ${active(n.href) ? "bg-accent/15 text-accent" : "text-paper/80 hover:bg-ink-2"}`}
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-8 border-t border-line pt-4 text-xs text-smoke">
            <p className="truncate">{user.email}</p>
            <button type="button" className="mt-2 underline" onClick={() => signOut(getAuthClient())}>
              Sign out
            </button>
          </div>
        </nav>
        <main className="min-w-0 flex-1 px-4 py-8 md:px-10">{children}</main>
      </div>
    </div>
  );
}

function Gate({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const toast = useToast();

  useEffect(() => onAuthStateChanged(getAuthClient(), setUser), []);

  if (user === undefined) return <Centered><p className="text-smoke">Loading…</p></Centered>;

  if (!user)
    return (
      <Centered>
        <h1 className="font-display text-3xl">Studio admin</h1>
        <p className="mt-3 text-sm text-smoke">Sign in with the studio&apos;s Google account to manage the website.</p>
        <Button
          className="mt-6 w-full"
          onClick={async () => {
            const provider = new GoogleAuthProvider();
            try {
              await signInWithPopup(getAuthClient(), provider);
            } catch (e) {
              const code = (e as { code?: string }).code ?? "";
              // Phones and in-app browsers often block popups: fall back to a full-page redirect.
              if (code === "auth/popup-blocked" || code === "auth/operation-not-supported-in-this-environment") {
                await signInWithRedirect(getAuthClient(), provider);
              } else if (code !== "auth/popup-closed-by-user") {
                toast((e as Error).message, "error");
              }
            }
          }}
        >
          Sign in with Google
        </Button>
        {EMULATORS && (
          <Button
            kind="ghost"
            className="mt-3 w-full"
            onClick={() =>
              signInWithCredential(
                getAuthClient(),
                GoogleAuthProvider.credential(JSON.stringify({ sub: "test-admin", email: ADMIN_EMAILS[0] ?? "owner@example.com", email_verified: true, name: "Test Admin" })),
              )
            }
          >
            Emulator: sign in as test admin
          </Button>
        )}
      </Centered>
    );

  const email = (user.email ?? "").toLowerCase();
  if (ADMIN_EMAILS.length && !ADMIN_EMAILS.includes(email))
    return (
      <Centered>
        <h1 className="font-display text-2xl">Not authorised</h1>
        <p className="mt-3 text-sm text-smoke">{user.email} isn&apos;t an admin for this site.</p>
        <Button kind="ghost" className="mt-6" onClick={() => signOut(getAuthClient())}>
          Use another account
        </Button>
      </Centered>
    );

  return <Frame user={user}>{children}</Frame>;
}

export default function Shell({ children }: { children: React.ReactNode }) {
  if (!firebaseEnabled)
    return (
      <Centered>
        <h1 className="font-display text-2xl">Admin isn&apos;t connected yet</h1>
        <p className="mt-3 text-left text-sm leading-relaxed text-smoke">
          Add the Firebase settings to <code className="text-paper">.env.local</code> (see <code className="text-paper">.env.example</code> and{" "}
          <code className="text-paper">SETUP.md</code>), then restart the site.
        </p>
      </Centered>
    );
  return (
    <ToastProvider>
      <Gate>{children}</Gate>
    </ToastProvider>
  );
}
