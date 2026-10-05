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
   npx firebase-tools deploy --only firestore:rules
   ```
8. Open `/admin`, sign in, and press **Import starter content**. Then replace the samples with real work.

## 3. Cloudinary (photo uploads)

1. Sign up at [cloudinary.com](https://cloudinary.com) (free).
2. **Settings → Upload → Add upload preset**: Signing mode **Unsigned**, Folder `still-and-story`. Turn on *Use filename* and *Unique filename*.
3. Put the cloud name and preset name in `.env.local`.

Uploads are resized in the browser to 2560 px before sending, and camera EXIF (camera, lens, f-stop, shutter, ISO) is read automatically for the lightbox's "Behind the frame" panel.

## 4. Enquiry emails

Get a free access key at [web3forms.com](https://web3forms.com) using the photographer's email, and set `NEXT_PUBLIC_WEB3FORMS_KEY`. Every enquiry is saved to the admin inbox **and** emailed. With no Firebase and no key, the form opens WhatsApp with the details prefilled instead.

## 5. Deploy on Cloudflare Pages

1. Push this folder to a GitHub repository (private is fine).
2. Cloudflare dashboard → **Workers & Pages → Create → Pages → Connect to Git** → pick the repo.
3. Build settings: Framework **Next.js (Static HTML Export)**, build command `npm run build`, output directory `out`, root directory `site` if the repo contains the parent folder.
4. **Environment variables**: add everything from `.env.local` (Production and Preview). Add `NODE_VERSION = 20`.
5. **Settings → Builds → Deploy hooks → Add** → copy the URL → paste it in the admin under **Settings → Publishing**. That powers the Publish button.
6. **Custom domains → Set up a domain** → buy or connect it (Cloudflare Registrar sells at cost). HTTPS is automatic.
7. Update **Settings → Website address** in the admin to the real domain and press Publish (this fixes sitemap and share-card URLs).

`public/_headers` sets security headers, `noindex` on `/admin` and `/gallery`, and long caching for static assets.

## 6. Launch checklist

- [ ] Real photos, bio, prices, testimonials, phone and email entered in the admin; starter samples deleted
- [ ] `firestore.rules` deployed with the photographer's email; a logged-out browser cannot open `/admin` data
- [ ] Cloudinary preset is **unsigned + folder-locked**; Web3Forms key set; a test enquiry arrives by email and in the inbox
- [ ] Publish button rebuilds the site (Cloudflare → Deployments shows a new build)
- [ ] Tested on a real Android phone and iPhone; Lighthouse mobile 90+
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
