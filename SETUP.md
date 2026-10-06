# Still & Story — setup and go-live

A cinematic photographer website with a private admin panel and **no backend server**. It costs nothing to run beyond the domain.

| Piece | Service | Cost |
| --- | --- | --- |
| Website hosting, DNS, SSL | Cloudflare Pages | Free (commercial use allowed) |
| Content database + admin login | Firebase Firestore + Auth (Spark plan) | Free |
| Photo storage, resizing, AVIF/WebP | Cloudinary | Free tier |
| Enquiry emails | Web3Forms | Free |
| Films | YouTube (unlisted is fine) | Free |
| Domain | Cloudflare Registrar | ~$10–11/year |

How it fits together: the admin writes to Firestore. Pressing **Publish** calls a Cloudflare deploy hook, which rebuilds the static site from Firestore in about a minute. Enquiries, favourites in client galleries, and availability work live, without publishing.

---

## 1. Run it locally

Requires Node 20.9 or newer.

```bash
npm install
npm run dev          # http://localhost:3000 — uses the built-in starter content until Firebase is set up
npm run build        # static site in /out
npm run lint && npm run typecheck
```

> The folder name `Still & Story` contains `&`, which breaks Windows npm shims, so the scripts call Next through `node` directly. Renaming the folder to `still-and-story` also fixes it.

## 2. Firebase (database + admin login)

Create every account **in the client's name**, and add yourself as a collaborator.

1. Go to [console.firebase.google.com](https://console.firebase.google.com) → **Add project** (Analytics not needed). Stay on the free **Spark** plan.
2. **Build → Firestore Database → Create database** → production mode → region `asia-south1` (Mumbai).
3. **Build → Authentication → Get started → Google** → enable.
4. **Authentication → Settings → Authorized domains** → add the real domain (and `*.pages.dev`).
5. **Project settings → Your apps → Web (</>)** → register → copy the config into `.env.local` (see `.env.example`).
6. Edit `firestore.rules`: put the photographer's Google email in `isAdmin()`. Put the same email in `NEXT_PUBLIC_ADMIN_EMAILS`.
7. Deploy the rules, once and after every change:
   ```bash
   npx firebase-tools login
   npx firebase-tools use --add          # pick the project; replaces demo-still-and-story in .firebaserc
   npx firebase-tools deploy --only firestore:rules   # again after every update to firestore.rules
   ```
8. Open `/admin`, sign in, and press **Import starter content**. Then replace the samples with real work.

### 2b. Spam protection with App Check (do this before launch)

The rules only check that an enquiry is well-formed. App Check also proves the request came from your website, which stops bots writing to Firestore directly. Follow this order; enforcing too early breaks the site.

1. Create a key at [google.com/recaptcha/admin](https://www.google.com/recaptcha/admin): type **Score based (v3)**, domains = your domain and `*.pages.dev`.
2. Firebase → **App Check → Apps** → your web app → **reCAPTCHA** → paste the **secret** key.
3. Put the **site** key in `NEXT_PUBLIC_RECAPTCHA_SITE_KEY` (Cloudflare env and `.env.local`) and redeploy.
4. Firebase → **Project settings → Service accounts → Generate new private key**. Paste the whole JSON on one line into a Cloudflare **encrypted** variable named `FIREBASE_SERVICE_ACCOUNT`. Never commit it. The build then reads through the Admin SDK, which App Check doesn't block.
5. Wait a day or two, until **App Check → Metrics** shows almost all Firestore requests as *verified*. Then press **Enforce** for Cloud Firestore.

## 3. Cloudinary (photo uploads)

1. Sign up at [cloudinary.com](https://cloudinary.com) (free).
2. **Settings → Upload → Add upload preset**: Signing mode **Unsigned**, Folder `still-and-story`. Turn on *Use filename* and *Unique filename*.
3. **Lock the preset down.** An unsigned preset name ends up in the site's JavaScript, so anyone who finds it could upload with it. In the same preset:
   - **Allowed formats:** `jpg, png, webp, mp4, mov, webm` (the videos are for the homepage showreel)
   - **Incoming transformation:** `c_limit,w_3000,h_3000`, so nothing larger than 3000 px is ever stored (the admin already resizes to 2560 px before uploading)
   - **Overwrite:** off, so nobody can replace an existing photo
   - **Settings → Security → Restricted media types:** block *Raw* uploads (keep images and video)
   - Optionally, turn on **Moderation → Manual** so you approve anything unexpected
   Cloudinary emails you when you near the free limits. Fully closing this gap needs signed uploads, which requires a small server function; that's not worth it at this scale.
4. Put the cloud name and preset name in `.env.local`.

Uploads are resized in the browser to 2560 px before sending, and camera EXIF (camera, lens, f-stop, shutter, ISO) is read automatically for the lightbox's "Behind the frame" panel.

## 4. Enquiry emails

Get a free access key at [web3forms.com](https://web3forms.com) using the photographer's email, and set `NEXT_PUBLIC_WEB3FORMS_KEY`. Every enquiry is saved to the admin inbox **and** emailed. With no Firebase and no key, the form opens WhatsApp with the details prefilled instead.

## 4b. Analytics (optional, free)

Business events are already wired: WhatsApp clicks, Book-a-date clicks, enquiries sent (with shoot type), quote estimator used and sent, film plays, lightbox opens, photo shares, and visitors picking an already-booked date.

1. Create a free account at [cloud.umami.is](https://cloud.umami.is), add the website, copy its **Website ID**.
2. Set `NEXT_PUBLIC_UMAMI_WEBSITE_ID` (Cloudflare env) and redeploy. Umami is cookieless, so no consent banner is needed.
3. In Umami → **Events** you'll see each event with its details. A month in, share the numbers with the client, e.g. "42 WhatsApp clicks, 11 enquiries".

Prefer Google Analytics? Set `NEXT_PUBLIC_GA_ID` instead (needs a cookie notice).

## 5. Deploy on Cloudflare Pages

1. Push this folder to a GitHub repository (private is fine).
2. Cloudflare dashboard → **Workers & Pages → Create → Pages → Connect to Git** → pick the repo.
3. Build settings: Framework **Next.js (Static HTML Export)**, build command `npm run build`, output directory `out`, root directory `site` if the repo contains the parent folder.
4. **Environment variables**: add everything from `.env.local` (Production and Preview). Add `NODE_VERSION = 20`.
5. **Settings → Builds → Deploy hooks → Add** → copy the URL → paste it in the admin under **Settings → Publishing**. That powers the Publish button.
6. **Custom domains → Set up a domain** → buy or connect it (Cloudflare Registrar sells at cost). HTTPS is automatic.
7. Update **Settings → Website address** in the admin to the real domain and press Publish (this fixes sitemap and share-card URLs).

`public/_headers` sets security headers, `noindex` on `/admin` and `/gallery`, and long caching for static assets.

## 5b. For the photographer

- **Showreel:** Admin → Settings → Homepage → *Showreel*. Upload a 10–20 s silent MP4 (under 100 MB; Cloudinary compresses it). Add the optional vertical 9:16 cut so phones don't crop it. With no video, the photo slideshow plays.
- **Install the admin on his phone:** open `yoursite.com/admin` → Chrome menu → *Add to Home screen* (Android) or Share → *Add to Home Screen* (iPhone). It opens full-screen like an app, with shortcuts to Enquiries and New gallery.
- **Publishing:** the header shows how many saved changes aren't live yet ("3 changes not live yet"); pressing *Publish 3* rebuilds the site in 1–2 minutes. Enquiries, client galleries and availability never need publishing.
- **Sharing a photo:** in any album, open a photo and tap *Share*. The link opens straight onto that frame.
- **Album proofing:** in a client gallery, turn on *Album selection* and set how many photos to pick (e.g. 40). The client sees a counter, can leave a note on any photo ("crop tighter", "use as cover") and presses *Send my selection*. Picks then lock; you get an email (if Web3Forms is set up), the dashboard shows "Album selections received", and the gallery page lists every pick with its note. *Download list* gives a CSV for the album designer; *Reopen selection* unlocks it.
- **Gallery PIN:** optional 4–6 digits per gallery. Send the link and the PIN in separate messages. The PIN is part of the database key, so a forwarded link alone opens nothing. Changing the PIN invalidates the old one.
- **Booking advances (Razorpay):** create a *Payment Link* in the Razorpay dashboard for the agreed amount, paste it on the enquiry, and tap *Send payment link on WhatsApp*. Tick *Advance received* when it's paid (marks the enquiry Booked). Optionally put a reusable *Payment Page* link in Settings → Payments to show "Already booked? Pay your advance" by the enquiry form. Razorpay charges ~2% per payment; there is no monthly fee.
- **Google reviews strip:** Settings → Payments & Google reviews. Enter the rating, review count and the profile link; the strip appears above the testimonials. Update the numbers every month or two (pulling them live needs Google's paid Places API).
- **Journal:** Admin → Journal. Write wedding stories and planning tips; each post is its own page with Google-friendly metadata. In the story text: blank line = new paragraph, `## ` heading, `> ` quote, `[photo 2]` places the 2nd photo.
- **City pages:** Admin → City pages. One page per city you want to be found in (e.g. "Wedding photographer in Chennai" at `/photography/wedding-photographer-in-chennai/`). Albums whose place matches the "Show albums from" words appear automatically. Linked from the footer and listed in the sitemap.
- **Tamil / English:** the nav has a தமிழ் / EN switch for the site's interface text (menus, headings, buttons, form). Album stories and other text he types in the admin stay as written. **Have a native Tamil speaker proofread `src/lib/i18n.ts` before launch.**

## 6. Launch checklist

- [ ] Real photos, bio, prices, testimonials, phone and email entered in the admin; starter samples deleted
- [ ] `firestore.rules` deployed with the photographer's email; a logged-out browser cannot open `/admin` data
- [ ] Cloudinary preset is **unsigned + folder-locked**; Web3Forms key set; a test enquiry arrives by email and in the inbox
- [ ] Publish button rebuilds the site (Cloudflare → Deployments shows a new build)
- [ ] Tested on a real Android phone and iPhone
- [ ] [PageSpeed Insights](https://pagespeed.web.dev) on the **live** URL (not localhost: local runs are skewed by missing compression/CDN and by whatever else the machine is doing). Accessibility, Best Practices and SEO should be 100; for Performance, the real-user (field) data matters more than the lab score on an animation-heavy site
- [ ] Google Search Console: add the domain, submit `/sitemap.xml`
- [ ] Google Business Profile created and linked to the site
- [ ] Cloudflare Web Analytics on (no cookie banner needed)
- [ ] Admin handover: 5-minute screen recording (add an album, reply to an enquiry, create a client gallery, Publish)

## 7. Test everything locally with the Firebase emulators (optional)

Requires Java 11+.

```bash
npx firebase-tools@13 emulators:start --project demo-still-and-story
```

Then create `.env.development.local` with:

```
NEXT_PUBLIC_FIREBASE_PROJECT_ID=demo-still-and-story
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=demo-still-and-story.firebaseapp.com
NEXT_PUBLIC_USE_EMULATORS=true
NEXT_PUBLIC_ADMIN_EMAILS=owner@example.com
```

`/admin` then shows an **Emulator: sign in as test admin** button. Uploads are stored inline (small) instead of in Cloudinary. The Emulator UI at http://127.0.0.1:4000 shows the data.

## 8. Automated tests and CI

```bash
npm run test:e2e        # builds into .e2e-out, starts the Firebase emulators, runs Playwright
npm run preview         # serve the last `npm run build` (out/) on http://localhost:4173
```

- 26 end-to-end tests in `tests/e2e/`: the public site (every scene, intro, pause control, estimator, contact sheet, album deep links, before/after, journal, city pages, Tamil, phone bar, sitemap/robots, 404), enquiries and availability, the admin (import, edit, publish badge, payment links, journal), client galleries (proofing, PIN, expiry) and the **security rules**, attacked directly through the Firestore API as an anonymous visitor.
- Tests use a copy of the rules with a test admin (`owner@example.com`), generated at run time, so the real `firestore.rules` never contains a test account. They never send real emails or analytics.
- Locally they use your installed Chrome (no browser download). Needs Java 11+ for the Firestore emulator.
- **GitHub Actions** (`.github/workflows/ci.yml`) runs lint, build, typecheck and the full test suite on every push and pull request. A red ✗ on a commit means something broke; the test report is attached to the run.

## 9. Reusable kit

`src/kit/` holds the signature effects (aperture intro, develop reveal, rack focus, frame counter, grease-pencil contact sheet, golden-hour accent, grain) with no ties to this site. See `src/kit/README.md` to drop them into the next project.

## Where things live

| What | Where |
| --- | --- |
| Design tokens, grain, develop / rack-focus effects | `src/app/globals.css` |
| Public pages | `src/app/(site)/` — home, `work/[slug]` |
| Admin | `src/app/admin/` + `src/components/admin/` |
| Client galleries | `src/app/gallery/` + `src/components/ClientGalleryView.tsx` |
| Content types (= Firestore collections) | `src/content/types.ts` |
| Starter content | `src/content/site.ts` |
| Build-time content loading | `src/lib/content.ts` |
| Security | `firestore.rules`, `public/_headers` |
