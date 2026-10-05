"use client";

import { useEffect, useState } from "react";
import type { AddOn, Photo } from "@/content/types";
import { imgUrl } from "@/lib/img";
import { listCol, newId, removeOne, saveOne, saveOrder, type WithId } from "@/lib/admin-db";
import { Area, Button, Card, Field, Num, PageHeader, StringList, Text, useSaver } from "./ui";
import { PhotoField } from "./PhotoPicker";

export type FieldDef = {
  key: string;
  label: string;
  kind: "text" | "area" | "number" | "photo" | "strings" | "addons";
  hint?: string;
  placeholder?: string;
};

type Row = Record<string, unknown> & { id: string; order?: number };

function AddOns({ value, onChange, label }: { value: AddOn[]; onChange: (v: AddOn[]) => void; label: string }) {
  const list = value ?? [];
  return (
    <Field label={label} hint="Optional extras the quote estimator offers">
      <div className="space-y-2">
        {list.map((a, i) => (
          <div key={i} className="flex gap-2">
            <input className="w-full rounded-md border border-line bg-ink-2 px-3 py-2 text-sm" value={a.name} placeholder="Drone coverage" onChange={(e) => onChange(list.map((x, k) => (k === i ? { ...x, name: e.target.value } : x)))} />
            <input type="number" className="w-32 rounded-md border border-line bg-ink-2 px-3 py-2 text-sm" value={a.price} onChange={(e) => onChange(list.map((x, k) => (k === i ? { ...x, price: Number(e.target.value) } : x)))} aria-label="Price in rupees" />
            <button type="button" className="rounded-md border border-line px-3 text-smoke hover:text-grease" onClick={() => onChange(list.filter((_, k) => k !== i))} aria-label="Remove">✕</button>
          </div>
        ))}
        <Button kind="ghost" onClick={() => onChange([...list, { name: "", price: 0 }])}>+ Add-on</Button>
      </div>
    </Field>
  );
}

export default function CollectionEditor({
  collection,
  title,
  sub,
  fields,
  blank,
  summary,
  thumb,
  folder,
}: {
  collection: string;
  title: string;
  sub: string;
  fields: FieldDef[];
  blank: () => Record<string, unknown>;
  summary: (r: Row) => string;
  thumb?: (r: Row) => Photo | undefined;
  folder: string;
}) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [draft, setDraft] = useState<Row | null>(null);
  const { busy, run } = useSaver();

  useEffect(() => {
    listCol<Row>(collection).then((r) => setRows(r as WithId<Row>[]));
  }, [collection]);

  const edit = (r: Row) => {
    setOpen(r.id);
    setDraft({ ...r });
  };
  const add = () => {
    const r = { ...blank(), id: newId(), order: rows?.length ?? 0 } as Row;
    setRows([...(rows ?? []), r]);
    edit(r);
  };
  const save = () =>
    draft &&
    run(async () => {
      await saveOne(collection, draft.id, draft);
      setRows((rs) => rs?.map((x) => (x.id === draft.id ? draft : x)) ?? null);
      setOpen(null);
    });
  const remove = (r: Row) => {
    if (!confirm(`Delete "${summary(r)}"?`)) return;
    run(async () => {
      await removeOne(collection, r.id);
      setRows((rs) => rs?.filter((x) => x.id !== r.id) ?? null);
    }, "Deleted");
  };
  const move = (i: number, d: number) => {
    if (!rows) return;
    const j = i + d;
    if (j < 0 || j >= rows.length) return;
    const next = [...rows];
    [next[i], next[j]] = [next[j], next[i]];
    setRows(next);
    run(() => saveOrder(collection, next.map((r) => r.id)), "Order saved");
  };

  const input = (f: FieldDef) => {
    if (!draft) return null;
    const v = draft[f.key];
    const set = (val: unknown) => setDraft({ ...draft, [f.key]: val });
    switch (f.kind) {
      case "text":
        return <Text key={f.key} label={f.label} hint={f.hint} placeholder={f.placeholder} value={String(v ?? "")} onChange={set} />;
      case "area":
        return <Area key={f.key} label={f.label} hint={f.hint} placeholder={f.placeholder} value={String(v ?? "")} onChange={set} />;
      case "number":
        return <Num key={f.key} label={f.label} hint={f.hint} value={Number(v ?? 0)} onChange={set} />;
      case "photo":
        return <PhotoField key={f.key} label={f.label} hint={f.hint} folder={folder} value={v as Photo | undefined} onChange={(p) => set(p ?? undefined)} />;
      case "strings":
        return <StringList key={f.key} label={f.label} hint={f.hint} value={(v as string[]) ?? []} onChange={set} />;
      case "addons":
        return <AddOns key={f.key} label={f.label} value={(v as AddOn[]) ?? []} onChange={set} />;
    }
  };

  return (
    <>
      <PageHeader title={title} sub={sub} actions={<Button onClick={add}>+ Add</Button>} />
      {!rows ? (
        <p className="text-smoke">Loading…</p>
      ) : rows.length === 0 ? (
        <Card><p className="text-sm text-smoke">Nothing yet — press Add.</p></Card>
      ) : (
        <ul className="space-y-3">
          {rows.map((r, i) => {
            const t = thumb?.(open === r.id && draft ? draft : r);
            return (
              <li key={r.id} className="rounded-lg border border-line">
                <div className="flex items-center gap-3 p-2 pr-4">
                  <div className="flex flex-col">
                    <button type="button" className="px-2 text-smoke hover:text-paper" onClick={() => move(i, -1)} aria-label="Move up">↑</button>
                    <button type="button" className="px-2 text-smoke hover:text-paper" onClick={() => move(i, 1)} aria-label="Move down">↓</button>
                  </div>
                  {thumb && (
                    <div className="h-12 w-16 shrink-0 overflow-hidden rounded bg-ink-2">
                      {t?.src && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={imgUrl(t, 480)} alt="" className="h-full w-full object-cover" />
                      )}
                    </div>
                  )}
                  <button type="button" className="min-w-0 flex-1 truncate text-left" onClick={() => (open === r.id ? setOpen(null) : edit(r))}>
                    {summary(r) || "Untitled"}
                  </button>
                  <button type="button" className="text-sm text-accent" onClick={() => (open === r.id ? setOpen(null) : edit(r))}>
                    {open === r.id ? "Close" : "Edit"}
                  </button>
                </div>
                {open === r.id && draft && (
                  <div className="space-y-5 border-t border-line p-4">
                    {fields.map(input)}
                    <div className="flex justify-between gap-2">
                      <Button onClick={save} disabled={busy}>{busy ? "Saving…" : "Save"}</Button>
                      <Button kind="danger" onClick={() => remove(r)}>Delete</Button>
                    </div>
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
