"use client";

import { createContext, useCallback, useContext, useState } from "react";

// Small, consistent form kit for the admin. Mobile-first: he will edit from his phone.

const input =
  "w-full rounded-md border border-line bg-ink-2 px-3 py-2.5 text-[15px] text-paper placeholder:text-smoke/60 focus:border-accent focus:outline-none";

type Base = { label: string; hint?: string; className?: string };

export function Field({ label, hint, className = "", children }: Base & { children: React.ReactNode }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-smoke">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-smoke/80">{hint}</span>}
    </label>
  );
}

export function Text({ value, onChange, placeholder, type = "text", ...b }: Base & { value: string; onChange: (v: string) => void; placeholder?: string; type?: string }) {
  return (
    <Field {...b}>
      <input type={type} className={input} value={value ?? ""} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </Field>
  );
}

export function Area({ value, onChange, rows = 4, placeholder, ...b }: Base & { value: string; onChange: (v: string) => void; rows?: number; placeholder?: string }) {
  return (
    <Field {...b}>
      <textarea className={`${input} resize-y`} rows={rows} value={value ?? ""} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </Field>
  );
}

export function Num({ value, onChange, ...b }: Base & { value: number; onChange: (v: number) => void }) {
  return (
    <Field {...b}>
      <input type="number" inputMode="numeric" className={input} value={Number.isFinite(value) ? value : 0} onChange={(e) => onChange(Number(e.target.value))} />
    </Field>
  );
}

export function Select<T extends string>({ value, onChange, options, ...b }: Base & { value: T; onChange: (v: T) => void; options: readonly T[] }) {
  return (
    <Field {...b}>
      <select className={input} value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function Toggle({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? "bg-accent" : "bg-line"}`}
      >
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-paper transition-transform ${checked ? "translate-x-5" : "translate-x-0.5"}`} />
      </button>
      <span>
        <span className="block text-sm text-paper">{label}</span>
        {hint && <span className="block text-xs text-smoke">{hint}</span>}
      </span>
    </label>
  );
}

/** Editable list of short strings (bullets, paragraphs). */
export function StringList({ value, onChange, multiline, addLabel = "Add line", ...b }: Base & { value: string[]; onChange: (v: string[]) => void; multiline?: boolean; addLabel?: string }) {
  const list = value ?? [];
  const set = (i: number, v: string) => onChange(list.map((x, k) => (k === i ? v : x)));
  return (
    <Field {...b}>
      <div className="space-y-2">
        {list.map((x, i) => (
          <div key={i} className="flex gap-2">
            {multiline ? (
              <textarea className={`${input} resize-y`} rows={3} value={x} onChange={(e) => set(i, e.target.value)} />
            ) : (
              <input className={input} value={x} onChange={(e) => set(i, e.target.value)} />
            )}
            <button type="button" className="shrink-0 rounded-md border border-line px-3 text-smoke hover:text-grease" onClick={() => onChange(list.filter((_, k) => k !== i))} aria-label="Remove">
              ✕
            </button>
          </div>
        ))}
        <Button kind="ghost" onClick={() => onChange([...list, ""])}>
          + {addLabel}
        </Button>
      </div>
    </Field>
  );
}

export function Button({
  children,
  onClick,
  kind = "primary",
  type = "button",
  disabled,
  className = "",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  kind?: "primary" | "ghost" | "danger";
  type?: "button" | "submit";
  disabled?: boolean;
  className?: string;
}) {
  const styles = {
    primary: "bg-accent text-ink hover:brightness-110",
    ghost: "border border-line text-paper hover:border-paper/40",
    danger: "border border-grease/50 text-grease hover:bg-grease hover:text-paper",
  }[kind];
  return (
    <button type={type} disabled={disabled} onClick={onClick} className={`inline-flex items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-medium transition disabled:opacity-50 ${styles} ${className}`}>
      {children}
    </button>
  );
}

export function Card({ title, children, actions }: { title?: string; children: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-line bg-ink-2/50 p-4 md:p-6">
      {(title || actions) && (
        <div className="mb-5 flex items-center justify-between gap-4">
          {title && <h2 className="font-display text-xl">{title}</h2>}
          {actions}
        </div>
      )}
      <div className="space-y-5">{children}</div>
    </section>
  );
}

export function PageHeader({ title, sub, actions }: { title: string; sub?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-4xl font-light md:text-5xl">{title}</h1>
        {sub && <p className="mt-2 text-sm text-smoke">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

// ---- Toasts ----
type Toast = { id: number; text: string; tone: "ok" | "error" };
const ToastCtx = createContext<(text: string, tone?: Toast["tone"]) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((text: string, tone: Toast["tone"] = "ok") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`rounded-md px-4 py-3 text-sm shadow-lg ${t.tone === "ok" ? "bg-paper text-ink" : "bg-grease text-paper"}`}>
            {t.text}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

/** Run an async save with a toast on success/failure. */
export function useSaver() {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const run = useCallback(
    async (fn: () => Promise<unknown>, ok = "Saved") => {
      setBusy(true);
      try {
        await fn();
        toast(ok);
        return true;
      } catch (e) {
        toast((e as Error).message || "Something went wrong", "error");
        return false;
      } finally {
        setBusy(false);
      }
    },
    [toast],
  );
  return { busy, run };
}
