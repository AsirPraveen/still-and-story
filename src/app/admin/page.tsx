"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Album, ClientGallery, StoredEnquiry } from "@/content/types";
import { exportAll, importStarter, isEmpty, listCol } from "@/lib/admin-db";
import { Button, Card, PageHeader, useSaver } from "@/components/admin/ui";

type Stats = { empty: boolean; newEnquiries: StoredEnquiry[]; total: number; albums: number; galleries: number; selections: ClientGallery[] };

async function fetchStats(): Promise<Stats> {
  const [empty, enquiries, albums, galleries] = await Promise.all([
    isEmpty(),
    listCol<StoredEnquiry>("inquiries", "createdAt"),
    listCol<Album>("albums"),
    listCol<ClientGallery>("galleries"),
  ]);
  return { empty, newEnquiries: enquiries.filter((e) => e.status === "New"), total: enquiries.length, albums: albums.length, galleries: galleries.length, selections: galleries.filter((g) => (g.selectionLimit ?? 0) > 0 && g.submittedAt) };
}

export default function Dashboard() {
  const [s, setS] = useState<Stats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { busy, run } = useSaver();

  const load = () =>
    fetchStats().then(setS, (e: Error) => setError(e.message));
  useEffect(() => {
    fetchStats().then(setS, (e: Error) => setError(e.message));
  }, []);

  if (error)
    return (
      <Card title="Can't reach the database">
        <p className="text-sm text-smoke">{error}</p>
        <p className="text-sm text-smoke">Check that this Google account is listed in firestore.rules (isAdmin) and that the rules are deployed.</p>
      </Card>
    );
  if (!s) return <p className="text-smoke">Loading…</p>;

  return (
    <>
      <PageHeader title="Good to see you" sub="Everything on the website is edited from here. Changes go live when you press Publish." />

      {s.empty && (
        <div className="mb-8">
          <Card title="First time here?">
            <p className="text-sm text-paper/80">The database is empty. Import the starter content (sample albums, films, prices and text) and then replace it with your own.</p>
            <Button disabled={busy} onClick={() => run(async () => { await importStarter(); await load(); }, "Starter content imported")}>
              Import starter content
            </Button>
          </Card>
        </div>
      )}

      {s.selections.length > 0 && (
        <div className="mb-8 rounded-lg border border-accent/60 bg-accent/5 p-4">
          <p className="font-medium text-accent">Album selections received</p>
          <ul className="mt-2 space-y-1 text-sm">
            {s.selections.map((g) => (
              <li key={g.id}>
                <Link href={`/admin/galleries/?id=${g.id}`} className="underline underline-offset-4">
                  {g.clientName || g.title}: {g.favourites?.length ?? 0} photo{(g.favourites?.length ?? 0) === 1 ? "" : "s"} picked
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          { n: s.newEnquiries.length, l: "New enquiries", href: "/admin/enquiries/" },
          { n: s.total, l: "All enquiries", href: "/admin/enquiries/" },
          { n: s.albums, l: "Albums", href: "/admin/albums/" },
          { n: s.galleries, l: "Client galleries", href: "/admin/galleries/" },
        ].map((x) => (
          <Link key={x.l} href={x.href} className="rounded-lg border border-line p-5 transition-colors hover:border-accent">
            <p className="font-display text-4xl font-light tabular-nums">{x.n}</p>
            <p className="mt-1 text-xs uppercase tracking-wider text-smoke">{x.l}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <Card title="Waiting for a reply" actions={<Link href="/admin/enquiries/" className="text-sm text-accent">All enquiries →</Link>}>
          {s.newEnquiries.length === 0 ? (
            <p className="text-sm text-smoke">You&apos;re all caught up.</p>
          ) : (
            <ul className="divide-y divide-line">
              {s.newEnquiries.slice(0, 5).map((e) => (
                <li key={e.id} className="flex items-center justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate">{e.name} · {e.shootType}</p>
                    <p className="truncate text-xs text-smoke">{[e.date, e.location].filter(Boolean).join(" · ") || e.phone}</p>
                  </div>
                  <Link href="/admin/enquiries/" className="shrink-0 text-sm text-accent">Open</Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Quick actions">
          <div className="flex flex-col gap-2">
            <Link href="/admin/albums/?new=1" className="rounded-md border border-line px-4 py-2.5 text-sm hover:border-paper/40">+ New album</Link>
            <Link href="/admin/galleries/?new=1" className="rounded-md border border-line px-4 py-2.5 text-sm hover:border-paper/40">+ New client gallery</Link>
            <Link href="/admin/availability/" className="rounded-md border border-line px-4 py-2.5 text-sm hover:border-paper/40">Block a date</Link>
            <Button
              kind="ghost"
              onClick={() =>
                run(async () => {
                  const blob = await exportAll();
                  const a = document.createElement("a");
                  a.href = URL.createObjectURL(blob);
                  a.download = `website-backup-${new Date().toISOString().slice(0, 10)}.json`;
                  a.click();
                }, "Backup downloaded")
              }
            >
              Download backup
            </Button>
          </div>
        </Card>
      </div>
    </>
  );
}
