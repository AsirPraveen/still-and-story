"use client";

import { useEffect, useMemo, useState } from "react";
import type { BlockedDate } from "@/content/types";
import { listCol, removeOne, saveOne } from "@/lib/admin-db";
import { today } from "@/lib/format";
import { Button, Card, PageHeader, useSaver } from "@/components/admin/ui";

const iso = (y: number, m: number, d: number) => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export default function Availability() {
  const [blocked, setBlocked] = useState<Map<string, string> | null>(null);
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    return { y: d.getFullYear(), m: d.getMonth() };
  });
  const { run } = useSaver();
  const now = today();

  useEffect(() => {
    listCol<BlockedDate>("blockedDates").then((rows) => setBlocked(new Map(rows.map((r) => [r.id, r.note ?? ""]))));
  }, []);

  const cells = useMemo(() => {
    const first = new Date(cursor.y, cursor.m, 1).getDay(); // 0 = Sunday
    const days = new Date(cursor.y, cursor.m + 1, 0).getDate();
    const lead = (first + 6) % 7; // weeks start on Monday
    return [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)] as (number | null)[];
  }, [cursor]);

  const toggle = (date: string) => {
    if (!blocked) return;
    const next = new Map(blocked);
    if (next.has(date)) {
      next.delete(date);
      setBlocked(next);
      run(() => removeOne("blockedDates", date), `${date} is open again`);
    } else {
      const note = window.prompt(`Block ${date}. Note (optional, private):`, "Booked");
      if (note === null) return;
      next.set(date, note);
      setBlocked(next);
      run(() => saveOne("blockedDates", date, { date, note }), `${date} blocked`);
    }
  };

  const shift = (d: number) => setCursor(({ y, m }) => ({ y: m + d < 0 ? y - 1 : m + d > 11 ? y + 1 : y, m: (m + d + 12) % 12 }));
  const upcoming = blocked ? [...blocked.entries()].filter(([d]) => d >= now).sort(([a], [b]) => a.localeCompare(b)) : [];

  return (
    <>
      <PageHeader title="Availability" sub="Tap a day to block or free it. The enquiry form tells visitors straight away if their date is taken. Changes are live instantly." />
      {!blocked ? (
        <p className="text-smoke">Loading…</p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <Card
            title={`${MONTHS[cursor.m]} ${cursor.y}`}
            actions={
              <div className="flex gap-2">
                <Button kind="ghost" onClick={() => shift(-1)}>←</Button>
                <Button kind="ghost" onClick={() => shift(1)}>→</Button>
              </div>
            }
          >
            <div className="grid grid-cols-7 gap-1 text-center text-xs text-smoke">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <span key={d} className="py-1">{d}</span>)}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {cells.map((d, i) => {
                if (d === null) return <span key={`x${i}`} />;
                const date = iso(cursor.y, cursor.m, d);
                const isBlocked = blocked.has(date);
                const past = date < now;
                return (
                  <button
                    key={date}
                    type="button"
                    disabled={past}
                    onClick={() => toggle(date)}
                    title={blocked.get(date) || undefined}
                    aria-pressed={isBlocked}
                    aria-label={`${date}${isBlocked ? ", blocked" : ""}`}
                    className={`aspect-square rounded-md text-sm transition-colors disabled:opacity-30 ${
                      isBlocked ? "bg-grease text-paper" : date === now ? "border border-accent" : "border border-line hover:border-paper/40"
                    }`}
                  >
                    {d}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-smoke">Red = booked. Past days are greyed out.</p>
          </Card>
          <Card title="Coming up">
            {upcoming.length === 0 ? (
              <p className="text-sm text-smoke">No dates blocked.</p>
            ) : (
              <ul className="divide-y divide-line">
                {upcoming.map(([d, note]) => (
                  <li key={d} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                    <span>
                      {new Date(`${d}T00:00`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}
                      {note && <span className="block text-xs text-smoke">{note}</span>}
                    </span>
                    <button type="button" className="text-xs text-accent" onClick={() => toggle(d)}>Free</button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      )}
    </>
  );
}
