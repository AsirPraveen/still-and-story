"use client";

import { useEffect, useState } from "react";
import type { Settings } from "@/content/types";
import { getPrivateConfig, getSettings, saveSettings, savePrivateConfig, type PrivateConfig } from "@/lib/admin-db";
import { localContent } from "@/content/site";
import { Area, Button, Card, Field, Num, PageHeader, StringList, Text, Toggle, useSaver } from "@/components/admin/ui";
import { PhotoField, PhotoGrid } from "@/components/admin/PhotoPicker";
import VideoField from "@/components/admin/VideoField";

export default function SettingsPage() {
  const [s, setS] = useState<Settings | null>(null);
  const [pub, setPub] = useState<PrivateConfig>({});
  const setP = (k: keyof PrivateConfig, v: string) => setPub((p) => ({ ...p, [k]: v }));
  const { busy, run } = useSaver();

  useEffect(() => {
    getSettings().then((d) => setS({ ...localContent.settings, ...(d ?? {}) }));
    getPrivateConfig().then((c) => setPub(c ?? {}));
  }, []);

  if (!s) return <p className="text-smoke">Loading…</p>;
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => setS({ ...s, [k]: v });
  const about = s.about;
  const setAbout = (patch: Partial<Settings["about"]>) => set("about", { ...about, ...patch });

  const save = () =>
    run(async () => {
      await saveSettings({ ...s, phone: s.phone.replace(/\D/g, "") });
      await savePrivateConfig({
        githubRepo: (pub.githubRepo ?? "").trim(),
        githubToken: (pub.githubToken ?? "").trim(),
        githubBranch: (pub.githubBranch ?? "").trim(),
        deployHook: (pub.deployHook ?? "").trim(),
      });
    }, "Settings saved — press Publish to update the live site");

  return (
    <>
      <PageHeader title="Settings" sub="Studio details, homepage words and the site's look." actions={<Button onClick={save} disabled={busy}>{busy ? "Saving…" : "Save settings"}</Button>} />
      <div className="grid gap-6 xl:grid-cols-2">
        <Card title="Studio">
          <div className="grid gap-4 sm:grid-cols-2">
            <Text label="Site name" value={s.name} onChange={(v) => set("name", v)} />
            <Text label="Photographer's name" value={s.photographer} onChange={(v) => set("photographer", v)} />
            <Text label="Tagline" value={s.tagline} onChange={(v) => set("tagline", v)} />
            <Text label="Home city" value={s.city} onChange={(v) => set("city", v)} />
            <Text label="WhatsApp number" value={s.phone} onChange={(v) => set("phone", v)} hint="With country code, e.g. 919876543210" />
            <Text label="Email" type="email" value={s.email} onChange={(v) => set("email", v)} />
            <Text label="Instagram handle" value={s.instagram} onChange={(v) => set("instagram", v.replace(/^@/, ""))} />
            <Text label="YouTube channel link" value={s.youtube ?? ""} onChange={(v) => set("youtube", v)} />
          </div>
        </Card>

        <Card title="Look & SEO">
          <Toggle
            checked={!s.accent}
            onChange={(v) => set("accent", v ? "" : "#d29b5b")}
            label="Golden-hour accent"
            hint="The accent colour follows the visitor's time of day. Turn off to pick one fixed colour."
          />
          {s.accent && (
            <Field label="Accent colour">
              <input type="color" value={s.accent} onChange={(e) => set("accent", e.target.value)} className="h-10 w-20 cursor-pointer rounded border border-line bg-transparent" />
            </Field>
          )}
          <Text label="Announcement bar" value={s.announcement ?? ""} onChange={(v) => set("announcement", v)} hint="Optional, e.g. “Now booking 2027 weddings”. Leave empty to hide." />
          <Text label="Website address" value={s.siteUrl} onChange={(v) => set("siteUrl", v)} hint="Used for Google and share previews, e.g. https://stillandstory.com" />
          <Area label="Search description" rows={2} value={s.seoDescription ?? ""} onChange={(v) => set("seoDescription", v)} hint="What Google shows under your name. About 150 characters." />
        </Card>

        <Card title="Homepage">
          <VideoField label="Showreel (optional)" folder="site/showreel" value={s.heroVideo} onChange={(v) => set("heroVideo", v)} hint="10–20 s, silent, landscape. Replaces the photo slideshow. Cloudinary compresses it automatically." />
          {s.heroVideo && (
            <VideoField label="Vertical cut for phones (optional)" folder="site/showreel" value={s.heroVideoMobile} onChange={(v) => set("heroVideoMobile", v)} hint="9:16 version so phones don't crop the landscape reel." />
          )}
          <Field label="Hero slideshow">
            <PhotoGrid folder="site/hero" photos={s.heroImages} onChange={(p) => set("heroImages", p)} />
          </Field>
          <Area label="How you work (the big statement)" rows={4} value={s.statement} onChange={(v) => set("statement", v)} />
        </Card>

        <Card title="About you">
          <PhotoField label="Portrait" folder="site/about" value={about.portrait} onChange={(p) => p && setAbout({ portrait: p })} />
          <StringList label="Your story (paragraphs)" multiline value={about.paragraphs} onChange={(v) => setAbout({ paragraphs: v })} addLabel="Add paragraph" />
          <Field label="Numbers" hint="Only honest numbers. Suffix is optional, e.g. +">
            <div className="space-y-2">
              {about.numbers.map((n, i) => (
                <div key={i} className="flex gap-2">
                  <input type="number" className="w-24 rounded-md border border-line bg-ink-2 px-3 py-2 text-sm" value={n.value} onChange={(e) => setAbout({ numbers: about.numbers.map((x, k) => (k === i ? { ...x, value: Number(e.target.value) } : x)) })} aria-label="Value" />
                  <input className="w-16 rounded-md border border-line bg-ink-2 px-3 py-2 text-sm" value={n.suffix ?? ""} onChange={(e) => setAbout({ numbers: about.numbers.map((x, k) => (k === i ? { ...x, suffix: e.target.value } : x)) })} aria-label="Suffix" />
                  <input className="w-full rounded-md border border-line bg-ink-2 px-3 py-2 text-sm" value={n.label} onChange={(e) => setAbout({ numbers: about.numbers.map((x, k) => (k === i ? { ...x, label: e.target.value } : x)) })} aria-label="Label" />
                  <button type="button" className="rounded-md border border-line px-3 text-smoke hover:text-grease" onClick={() => setAbout({ numbers: about.numbers.filter((_, k) => k !== i) })} aria-label="Remove">✕</button>
                </div>
              ))}
              <Button kind="ghost" onClick={() => setAbout({ numbers: [...about.numbers, { value: 0, label: "" }] })}>+ Number</Button>
            </div>
          </Field>
        </Card>

        <Card title="Instagram strip (footer)">
          <p className="text-xs text-smoke">Six hand-picked squares. Faster and lighter than an Instagram widget.</p>
          <PhotoGrid folder="site/instagram" photos={s.instagramPhotos ?? []} onChange={(p) => set("instagramPhotos", p)} />
        </Card>

        <Card title="Payments & Google reviews">
          <Text
            label="Advance payment page (optional)"
            value={s.paymentPageUrl ?? ""}
            onChange={(v) => set("paymentPageUrl", v.trim())}
            hint="A Razorpay Payment Page link (Razorpay → Payment Pages). Shows “Already booked? Pay your advance” by the enquiry form. For per-booking amounts, use the payment link field on each enquiry."
          />
          <div className="grid grid-cols-2 gap-4">
            <Num label="Google rating" value={s.reviews?.rating ?? 0} onChange={(v) => set("reviews", { rating: Math.min(5, Math.max(0, v)), count: s.reviews?.count ?? 0, url: s.reviews?.url ?? "" })} hint="e.g. 4.9 — leave 0 to hide" />
            <Num label="Number of reviews" value={s.reviews?.count ?? 0} onChange={(v) => set("reviews", { rating: s.reviews?.rating ?? 0, count: Math.max(0, Math.round(v)), url: s.reviews?.url ?? "" })} />
          </div>
          <Text label="Google reviews link" value={s.reviews?.url ?? ""} onChange={(v) => set("reviews", { rating: s.reviews?.rating ?? 0, count: s.reviews?.count ?? 0, url: v.trim() })} hint="Google Business Profile → Ask for reviews / Share profile. Update the numbers now and then." />
        </Card>

        <Card title="Publishing">
          <p className="text-xs text-smoke">
            The Publish button rebuilds the site on GitHub and deploys it to Firebase Hosting (about 3 minutes). These are stored privately: only admins can read them.
          </p>
          <Text label="GitHub repository" value={pub.githubRepo ?? ""} onChange={(v) => setP("githubRepo", v)} placeholder="owner/still-and-story" />
          <Text
            label="GitHub token"
            type="password"
            value={pub.githubToken ?? ""}
            onChange={(v) => setP("githubToken", v)}
            placeholder="github_pat_…"
            hint="Fine-grained token for this repository only, permission Actions: Read and write (see SETUP.md). Renew it before it expires."
          />
          <Text label="Branch" value={pub.githubBranch ?? ""} onChange={(v) => setP("githubBranch", v)} placeholder="main" />
          {pub.githubRepo && (
            <a className="text-sm text-accent underline underline-offset-4" href={`https://github.com/${pub.githubRepo.trim()}/actions/workflows/deploy.yml`} target="_blank" rel="noopener">
              Watch deploys on GitHub ↗
            </a>
          )}
          <Text
            label="Deploy hook URL (other hosts only)"
            value={pub.deployHook ?? ""}
            onChange={(v) => setP("deployHook", v)}
            hint="Only if the site is hosted on Cloudflare Pages or Netlify instead of Firebase. Leave empty otherwise."
          />
        </Card>
      </div>
      <div className="sticky bottom-4 mt-8 flex justify-end">
        <Button onClick={save} disabled={busy}>{busy ? "Saving…" : "Save settings"}</Button>
      </div>
    </>
  );
}
