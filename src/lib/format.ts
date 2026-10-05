const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

/** ₹75,000 / ₹1,50,000 — Indian digit grouping. */
export const inr = (n: number) => rupees.format(n);

/** Today as yyyy-mm-dd in the visitor's local time. */
export function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Accepts a YouTube URL (watch, youtu.be, shorts, embed) or a bare ID; returns the ID. */
export function youtubeId(input: string): string {
  const s = (input ?? "").trim();
  const m = s.match(/(?:youtu\.be\/|v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/);
  return m ? m[1] : s;
}
