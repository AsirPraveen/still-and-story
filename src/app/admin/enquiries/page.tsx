"use client";

import { useEffect, useState } from "react";
import type { EnquiryStatus, StoredEnquiry } from "@/content/types";
import { listCol, patchOne, removeOne } from "@/lib/admin-db";
import { whatsappLink } from "@/lib/enquiry";
import { Button, Card, PageHeader, useSaver } from "@/components/admin/ui";

const STATUSES: EnquiryStatus[] = ["New", "Replied", "Booked", "Closed"];
const TONE: Record<EnquiryStatus, string> = {
  New: "bg-accent text-ink",
  Replied: "bg-paper/15 text-paper",
  Booked: "bg-emerald-500/20 text-emerald-300",
  Closed: "bg-line text-smoke",
};

const when = (e: StoredEnquiry) => (e.createdAt?.seconds ? new Date(e.createdAt.seconds * 1000).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "");

export default function Enquiries() {
  const [rows, setRows] = useState<StoredEnquiry[] | null>(null);
  const [filter, setFilter] = useState<EnquiryStatus | "All">("All");
  const [open, setOpen] = useState<string | null>(null);
  const { run } = useSaver();

  useEffect(() => {
    listCol<StoredEnquiry>("inquiries", "createdAt").then(setRows);
  }, []);

  const update = (id: string, patch: Partial<StoredEnquiry>) => {
    setRows((r) => r?.map((x) => (x.id === id ? { ...x, ...patch } : x)) ?? null);
    return run(() => patchOne("inquiries", id, patch), patch.status ? `Marked ${patch.status}` : "Saved");
  };

  if (!rows) return <p className="text-smoke">Loading…</p>;
  const shown = filter === "All" ? rows : rows.filter((r) => r.status === filter);

  return (
    <>
      <PageHeader title="Enquiries" sub="Every message from the website's enquiry form lands here." />
      <div className="mb-6 flex flex-wrap gap-2">
        {(["All", ...STATUSES] as const).map((s) => (
          <button key={s} type="button" onClick={() => setFilter(s)} className={`rounded-full border px-4 py-1.5 text-sm ${filter === s ? "border-accent text-accent" : "border-line text-paper/70"}`}>
            {s} {s === "All" ? rows.length : rows.filter((r) => r.status === s).length}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <Card>
          <p className="text-sm text-smoke">Nothing here yet.</p>
        </Card>
      ) : (
        <ul className="space-y-3">
          {shown.map((e) => {
            const isOpen = open === e.id;
            const firstName = e.name.split(" ")[0];
            const reply = `Hi ${firstName}, thank you for reaching out about your ${e.shootType.toLowerCase()}${e.date ? ` on ${e.date}` : ""}! `;
            return (
              <li key={e.id} className="rounded-lg border border-line bg-ink-2/40">
                <button type="button" className="flex w-full items-center gap-4 p-4 text-left" onClick={() => setOpen(isOpen ? null : e.id)} aria-expanded={isOpen}>
                  <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs ${TONE[e.status]}`}>{e.status}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">
                      {e.name} · <span className="text-paper/70">{e.shootType}</span>
                    </span>
                    <span className="block truncate text-xs text-smoke">{[e.date && `For ${e.date}`, e.location, e.budget].filter(Boolean).join(" · ")}</span>
                  </span>
                  <span className="hidden shrink-0 text-xs text-smoke sm:block">{when(e)}</span>
                </button>

                {isOpen && (
                  <div className="space-y-5 border-t border-line p-4">
                    <dl className="grid gap-3 text-sm sm:grid-cols-3">
                      <div><dt className="text-xs text-smoke">Phone</dt><dd>{e.phone}</dd></div>
                      <div><dt className="text-xs text-smoke">Email</dt><dd className="break-all">{e.email || "—"}</dd></div>
                      <div><dt className="text-xs text-smoke">Received</dt><dd>{when(e)}</dd></div>
                    </dl>
                    {e.message && <p className="whitespace-pre-wrap rounded-md bg-ink p-4 text-sm leading-relaxed text-paper/90">{e.message}</p>}

                    <div className="flex flex-wrap gap-2">
                      <a className="rounded-md bg-accent px-4 py-2.5 text-sm font-medium text-ink" href={whatsappLink(e.phone.replace(/\D/g, ""), reply)} target="_blank" rel="noopener" onClick={() => e.status === "New" && update(e.id, { status: "Replied" })}>
                        Reply on WhatsApp
                      </a>
                      {e.email && (
                        <a className="rounded-md border border-line px-4 py-2.5 text-sm" href={`mailto:${e.email}?subject=${encodeURIComponent(`Your ${e.shootType} enquiry`)}&body=${encodeURIComponent(reply)}`} onClick={() => e.status === "New" && update(e.id, { status: "Replied" })}>
                          Reply by email
                        </a>
                      )}
                      <select className="rounded-md border border-line bg-ink-2 px-3 py-2.5 text-sm" value={e.status} onChange={(ev) => update(e.id, { status: ev.target.value as EnquiryStatus })} aria-label="Status">
                        {STATUSES.map((s) => <option key={s}>{s}</option>)}
                      </select>
                    </div>

                    <textarea
                      className="w-full rounded-md border border-line bg-ink-2 px-3 py-2 text-sm"
                      rows={2}
                      placeholder="Private notes (only you see these)"
                      defaultValue={e.notes ?? ""}
                      onBlur={(ev) => ev.target.value !== (e.notes ?? "") && update(e.id, { notes: ev.target.value })}
                    />
                    <Button
                      kind="danger"
                      onClick={() => {
                        if (!confirm(`Delete the enquiry from ${e.name}? This can't be undone.`)) return;
                        run(async () => {
                          await removeOne("inquiries", e.id);
                          setRows((r) => r?.filter((x) => x.id !== e.id) ?? null);
                        }, "Deleted");
                      }}
                    >
                      Delete
                    </Button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
