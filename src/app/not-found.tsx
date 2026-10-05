import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-ink px-6 text-center">
      <span className="label">Frame 404 · overexposed</span>
      <h1 className="mt-6 font-display text-[clamp(56px,10vw,140px)] font-light leading-[0.9]">
        This frame <em>didn&apos;t develop.</em>
      </h1>
      <p className="mt-6 max-w-md text-paper/70">The page you were looking for isn&apos;t on this roll. The rest of the work is a click away.</p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link href="/" className="rounded-full bg-accent px-6 py-3 font-medium text-ink">Back to the work</Link>
        <Link href="/#enquire" className="rounded-full border border-line px-6 py-3 text-paper">Book a date</Link>
      </div>
    </main>
  );
}
