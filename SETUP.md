# Still & Story — complete setup (Firebase Hosting)

Follow the steps in order. By step 9 the site is live on a free `*.web.app` address with the admin working; steps 10 onwards add the domain and the extras. Plan on 2–3 hours the first time.

**How it fits together:** the website is a set of static files on **Firebase Hosting**. The admin panel saves to **Firestore**. Pressing **Publish** in the admin starts a **GitHub Actions** job that rebuilds the site from Firestore and deploys it, which takes about 3 minutes. Photos live on **Cloudinary**. Enquiries, client galleries and availability work live, without publishing.

| Piece | Service | Cost |
| --- | --- | --- |
| Website hosting + SSL | Firebase Hosting (Spark plan) | Free: 10 GB stored, 360 MB/day transfer (photos are on Cloudinary, so this goes far) |
| Database + admin login | Firestore + Firebase Auth (Spark) | Free: 50k reads, 20k writes a day |
| Build + Publish | GitHub Actions | Free: 2,000 minutes/month on private repos (~3 min per publish) |
| Photos, video, resizing | Cloudinary | Free tier (~25 GB storage + bandwidth a month) |
| Enquiry emails | Web3Forms | Free (250 emails/month) |
| Films | YouTube (unlisted is fine) | Free |
| Domain | Any registrar | ~₹800–1,200/year for .com |

> Create every account (Google/Firebase, Cloudinary, Web3Forms, domain) **in the client's name**, and add yourself as a collaborator. The GitHub repo can stay in your account.

---

## 0. What you need on your computer

- **Node.js 20** or newer: `node -v`
- **Git**, with this project already pushed to GitHub
- **Java 11+**, only for running the automated tests: `java -version`
- **A terminal open in the `site` folder.** Every command below runs from there.

The folder name `Still & Story` contains `&`, which breaks Windows `npx` and `.bin` shims. That's why every command here is an `npm run …` script that calls tools through `node` directly. Don't use `npx` in this folder.

## 1. Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. With no Firebase settings yet, it uses the built-in starter content, and `/admin` says "not connected yet". That's expected.

## 2. Create the Firebase project

1. Go to [console.firebase.google.com](https://console.firebase.google.com) → **Create a project** (signed in with the client's Google account).
   - Name: e.g. `still-and-story`. Note the **project ID** it shows; it may get a suffix.
   - Google Analytics: **off** (not needed).
   - Stay on the free **Spark** plan. Don't upgrade.
2. **Build → Firestore Database → Create database**
   - Location: **`asia-south1` (Mumbai)**. This can't be changed later.
   - Start in **production mode** (the project's own rules replace these in step 6).
3. **Build → Authentication → Get started → Sign-in method → Google → Enable**. Pick the support email (the client's) → **Save**.
4. **Build → Hosting → Get started.** Click **Next** through the screens (ignore the commands it shows) → **Continue to console**. This creates the default site, `PROJECT-ID.web.app`.
5. **Project settings (gear icon) → General → Your apps → Web (`</>`)**
   - Nickname: `website`. **Don't** tick "Also set up Firebase Hosting" (it's already set up).
   - **Register app** and copy the `firebaseConfig` values. You need `apiKey`, `authDomain`, `projectId` and `appId`.

## 3. Choose the admin account

The **admin** is the Google account that can open `/admin`. Use the photographer's Gmail. You can list several, separated by commas.

1. Open `firestore.rules` and put the email(s), **lowercase**, in `isAdmin()`:
   ```
   && request.auth.token.email.lower() in ['photographer@gmail.com'];
   ```
   For several admins: `in ['photographer@gmail.com', 'you@gmail.com']`
2. Commit this change; the deploy in step 8 sends the rules to Firebase:
   ```bash
   git add firestore.rules && git commit -m "Set admin email" && git push
   ```

## 4. Cloudinary (photo and video uploads)

1. Sign up at [cloudinary.com](https://cloudinary.com) (free). Note your **cloud name** on the dashboard.
2. **Settings (gear) → Upload → Upload presets → Add upload preset**
   - **Signing mode: Unsigned**
   - **Folder:** `still-and-story`
   - **Use filename:** on. **Unique filename:** on. **Overwrite:** off.
   - **Allowed formats:** `jpg, png, webp, mp4, mov, webm`
   - **Incoming transformation:** `c_limit,w_3000,h_3000` (nothing larger than 3000 px is ever stored)
   - Save, and note the **preset name**.
3. **Settings → Security → Restricted media types:** block *Raw* uploads (keep images and video).
4. Optional: **Moderation → Manual** on the preset, if you want to approve anything unexpected.

The admin resizes photos to 2560 px and reads their camera details (camera, lens, f-stop, shutter, ISO) before uploading, so real uploads are small. An unsigned preset name is visible in the site's code, which is why the restrictions above matter.

## 5. Web3Forms (enquiry emails)

Go to [web3forms.com](https://web3forms.com), enter **the photographer's email** and get the **access key** from the email they send. Every enquiry is then emailed, as well as saved to the admin inbox.

## 6. Local settings file

Copy `.env.example` to **`.env.local`** (it's git-ignored) and fill in:

```
NEXT_PUBLIC_FIREBASE_API_KEY=<apiKey>
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=<authDomain>        # PROJECT-ID.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=<projectId>
NEXT_PUBLIC_FIREBASE_APP_ID=<appId>
NEXT_PUBLIC_ADMIN_EMAILS=photographer@gmail.com       # same as firestore.rules
NEXT_PUBLIC_CLOUDINARY_CLOUD=<cloud name>
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=<preset name>
NEXT_PUBLIC_WEB3FORMS_KEY=<access key>
```

Leave the reCAPTCHA, analytics and `FIREBASE_SERVICE_ACCOUNT` lines empty for now.

Then connect the Firebase CLI and deploy the security rules once from your computer:

```bash
npm run firebase -- login                   # opens a browser; sign in with the client's Google account
npm run firebase -- use --add               # pick the project, alias "default" (updates .firebaserc)
npm run firebase -- deploy --only firestore:rules
```

Restart `npm run dev`, open http://localhost:3000/admin, sign in with Google, and press **Import starter content**. The admin now works against the real database, and your laptop is the first place to try it.

## 7. GitHub: let Actions build and deploy

The deploy workflow (`.github/workflows/deploy.yml`) needs the public config, plus one secret: a service-account key that lets it read Firestore and deploy.

**a. The service-account key**

1. Firebase console → **Project settings → Service accounts → Firebase Admin SDK → Generate new private key** → a `.json` file downloads. Keep it safe, and **never commit it**.
2. Give that account permission to deploy. Open [console.cloud.google.com/iam-admin/iam](https://console.cloud.google.com/iam-admin/iam), select the same project, find **`firebase-adminsdk-…@PROJECT-ID.iam.gserviceaccount.com`** → pencil icon → **Add another role**, and add:
   - **Firebase Admin**
   - **API Keys Viewer**
   - **Service Usage Consumer**

   → **Save**.

**b. Repository secret and variables.** In GitHub, open the repo → **Settings → Secrets and variables → Actions**:

- **Secrets** tab → **New repository secret**: name `FIREBASE_SERVICE_ACCOUNT`, value = the **whole contents** of the downloaded `.json` file.
- **Variables** tab → **New repository variable**, one each. The values are the same as `.env.local`:

  | Variable | Value |
  | --- | --- |
  | `NEXT_PUBLIC_FIREBASE_API_KEY` | apiKey |
  | `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | authDomain |
  | `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | projectId |
  | `NEXT_PUBLIC_FIREBASE_APP_ID` | appId |
  | `NEXT_PUBLIC_ADMIN_EMAILS` | admin email(s) |
  | `NEXT_PUBLIC_CLOUDINARY_CLOUD` | cloud name |
  | `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` | preset name |
  | `NEXT_PUBLIC_WEB3FORMS_KEY` | access key |

  Optional, add later if used: `NEXT_PUBLIC_RECAPTCHA_SITE_KEY`, `NEXT_PUBLIC_UMAMI_WEBSITE_ID`, `NEXT_PUBLIC_GA_ID`.

## 8. First deploy

Push any commit to `main`, or open **GitHub → Actions → Deploy → Run workflow**. In about 3 minutes it:

1. builds the site **from Firestore** (the content you imported in step 6),
2. deploys it to Firebase Hosting, and
3. deploys `firestore.rules`.

Open **`https://PROJECT-ID.web.app`**. That's the live site. If the run fails, click it; the red step names the problem. A permission error means a role from step 7a is missing.

> Deploying from your computer instead also works: `npm run deploy`. It builds with `.env.local`, then deploys hosting and rules with your `firebase login`.

## 9. Hook up the admin's Publish button

The Publish button starts the Deploy workflow through GitHub's API. That needs a token limited to this one repository.

1. GitHub → your profile picture → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**
   - Name: `Still & Story publish`
   - Expiration: the longest offered (e.g. 1 year). **Put a reminder in your calendar to renew it.**
   - Repository access: **Only select repositories** → `still-and-story`
   - Permissions → Repository permissions → **Actions: Read and write** (nothing else)
   - **Generate token** and copy it (`github_pat_…`).
2. Open the live admin at `https://PROJECT-ID.web.app/admin` → **Settings → Publishing**:
   - GitHub repository: `AsirPraveen/still-and-story`
   - GitHub token: paste it
   - Branch: `main`
   - **Save settings**
3. Change something small (e.g. the tagline), save, and press **Publish 1** in the header. About 3 minutes later the live site shows it. The **Watch deploys on GitHub** link in Settings shows the progress.

The token is stored in Firestore under `private/config`, which only admins can read. If it expires, Publish shows a clear "token expired" message; make a new one and paste it in.

**The site is now fully working on `PROJECT-ID.web.app`.** The rest adds the domain and polish.

---

## 10. Domain

**Buy it.** It must be registered in the client's name.

- **.com:** [Cloudflare Registrar](https://www.cloudflare.com/products/registrar/) (sells at cost, ~$10/year, with free DNS and email forwarding) or [Porkbun](https://porkbun.com).
- **.in:** GoDaddy, BigRock or Hostinger. Check the **renewal** price, not just the first-year offer.

**Connect it to Firebase Hosting.**

1. Firebase → **Hosting → Add custom domain** → enter `yourdomain.com`. Tick **Redirect** for `www.yourdomain.com` to the main domain, or add it as a second domain.
2. Firebase shows DNS records (a **TXT** to verify ownership, then **A** records). Add them at your DNS provider exactly as shown.
   - On Cloudflare DNS, set each record to **DNS only** (grey cloud), not Proxied, so Firebase can issue the SSL certificate.
3. Wait for **Connected** (minutes to a few hours). HTTPS is automatic.

**Then:**

1. Firebase → **Authentication → Settings → Authorized domains → Add domain** → `yourdomain.com` (and `www.yourdomain.com`). Without this, admin sign-in fails on the real domain.
2. Admin → **Settings → Website address** → `https://yourdomain.com` → Save → **Publish**. This fixes the sitemap and share-card links.
3. Recommended for phone sign-in: set the GitHub variable `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` (and `.env.local`) to **`yourdomain.com`** and redeploy. Firebase Hosting serves the sign-in handler on your own domain, which avoids Safari's third-party-cookie problems.

## 11. Professional email (free)

- **Domain at Cloudflare:** **Email → Email Routing** → forward `hello@yourdomain.com` to the photographer's Gmail.
- **Elsewhere:** most registrars offer free forwarding, or use [ImprovMX](https://improvmx.com) (free).
- **To also send as hello@:** Gmail → Settings → Accounts → **Send mail as** (needs an SMTP service), or Zoho Mail's free plan.

Then put `hello@yourdomain.com` in admin **Settings → Email**.

## 12. Spam protection with App Check (before launch)

The rules check that an enquiry is well-formed. App Check also proves the request came from your website, which stops bots writing to Firestore directly. Follow this order; enforcing too early breaks the site.

1. [google.com/recaptcha/admin](https://www.google.com/recaptcha/admin) → create a key: **Score based (v3)**. Domains: `yourdomain.com`, `PROJECT-ID.web.app`, `localhost`.
2. Firebase → **App Check → Apps** → your web app → **reCAPTCHA** → paste the **secret** key → Save.
3. Add the **site** key as GitHub variable `NEXT_PUBLIC_RECAPTCHA_SITE_KEY` (and in `.env.local`) → redeploy.
4. Wait a day or two, until **App Check → APIs → Cloud Firestore** shows almost all requests as *verified*. Then press **Enforce**.

The build reads Firestore with the service account, which App Check doesn't block, so publishing keeps working after you enforce.

## 13. Analytics (optional, free)

1. [cloud.umami.is](https://cloud.umami.is) → add the website → copy the **Website ID**.
2. Add GitHub variable `NEXT_PUBLIC_UMAMI_WEBSITE_ID` → redeploy. Umami is cookieless, so no consent banner is needed.
3. Umami → **Events** shows each event with its details: WhatsApp clicks, Book-a-date clicks, enquiries (with shoot type), estimator used and sent, film plays, photo shares, and visitors who picked an already-booked date.

Prefer Google Analytics? Set `NEXT_PUBLIC_GA_ID` instead (needs a cookie notice).

## 14. Google

1. [Google Search Console](https://search.google.com/search-console) → add the domain (DNS verification) → **Sitemaps** → submit `https://yourdomain.com/sitemap.xml`.
2. [Google Business Profile](https://business.google.com) → create the studio profile and add the website. This is the biggest free source of local enquiries. Ask past clients for reviews there.
3. Put the rating, review count and profile link in admin **Settings → Payments & Google reviews**.

## 15. Real content

In the admin, replace every sample:

- **Settings:** names, city, WhatsApp number (with country code, e.g. `919876543210`), email, Instagram, tagline, statement, about text and portrait, honest numbers, hero photos or showreel, Instagram strip.
- **Albums, Films, Testimonials, Services & prices, Journal, City pages:** add the real ones, then delete the samples.
- **Availability:** block booked dates.
- Press **Publish**.

Have a native Tamil speaker proofread `src/lib/i18n.ts` (the Tamil interface text) before launch.

## 16. Launch checklist

- [ ] Live on the custom domain with HTTPS; `www` redirects
- [ ] Admin sign-in works on the custom domain (authorized domain added)
- [ ] All samples replaced; **Publish** updates the live site
- [ ] A test enquiry arrives by email **and** in the admin inbox
- [ ] A test client gallery opens on a phone; PIN and proofing work
- [ ] Logged out, `/admin` shows only the sign-in screen
- [ ] App Check enforced (step 12)
- [ ] Cloudinary preset restricted (step 4)
- [ ] Tested on a real Android phone and an iPhone
- [ ] [PageSpeed Insights](https://pagespeed.web.dev) on the live URL. Accessibility, Best Practices and SEO should be 100. For Performance, trust the real-user (field) data over the lab score on an animation-heavy site.
- [ ] Search Console sitemap submitted; Google Business Profile live
- [ ] GitHub token renewal date in your calendar
- [ ] Handover: a 5-minute screen recording (add an album, reply to an enquiry, create a client gallery, Publish) and the photographer's guide below

---

## For the photographer

- **Publishing:** the header shows how many saved changes aren't live yet ("3 changes not live yet"). Pressing **Publish 3** updates the site in about 3 minutes. Enquiries, client galleries and availability never need publishing.
- **Install the admin on his phone:** open `yourdomain.com/admin` → Chrome menu → *Add to Home screen* (Android) or Share → *Add to Home Screen* (iPhone). It opens full-screen like an app.
- **Showreel:** Settings → Homepage → *Showreel*. Upload a 10–20 s silent MP4 (under 100 MB). The optional vertical 9:16 cut stops phones cropping it. With no video, the photo slideshow plays.
- **Sharing a photo:** in any album, open a photo and tap *Share*. The link opens straight onto that frame.
- **Album proofing:** in a client gallery, turn on *Album selection* and set how many to pick (e.g. 40).
  - The client sees a counter, can leave a note on any photo, and presses *Send my selection*. Their picks then lock.
  - You get an email, the dashboard shows "Album selections received", and the gallery page lists every pick with its note.
  - *Download list* gives a CSV for the album designer. *Reopen selection* unlocks the picks.
- **Gallery PIN:** optional, 4–6 digits. Send the link and the PIN in separate messages; the link alone opens nothing.
- **Booking advances (Razorpay):** create a *Payment Link* in Razorpay for the agreed amount, paste it on the enquiry, and tap *Send payment link on WhatsApp*. Tick *Advance received* when paid. An optional reusable *Payment Page* link (Settings → Payments) shows "Already booked? Pay your advance" by the enquiry form. Razorpay charges about 2% per payment, with no monthly fee.
- **Journal:** in the story text, a blank line starts a new paragraph, `## ` makes a heading, `> ` makes a quote, and `[photo 2]` places the 2nd photo.
- **City pages:** one per city to be found in, e.g. "Wedding photographer in Chennai". Albums whose place matches "Show albums from" appear automatically.
- **Tamil / English:** the nav switch translates the site's interface. Text he types in the admin stays as written.

---

## For developers

**Local testing with the emulators.** Run `npm run firebase -- emulators:start --project demo-still-and-story`, then create `.env.development.local`:

```
NEXT_PUBLIC_FIREBASE_PROJECT_ID=demo-still-and-story
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=demo-still-and-story.firebaseapp.com
NEXT_PUBLIC_USE_EMULATORS=true
NEXT_PUBLIC_ADMIN_EMAILS=owner@example.com
```

`/admin` then shows an **Emulator: sign in as test admin** button. Delete the file to go back to the real project.

**Automated tests.**

```bash
npm run test:e2e        # builds into .e2e-out, starts the emulators, runs 26 Playwright tests
npm run preview         # serve the last build (out/) on http://localhost:4173
```

The tests cover the public site, enquiries, the admin, client galleries and the security rules (attacked directly through the Firestore API). They use a generated copy of the rules with a test admin, so the real `firestore.rules` stays clean, and they never send emails. **CI** (`.github/workflows/ci.yml`) runs lint, build, typecheck and the tests on every push.

**Reusable kit.** `src/kit/` holds the signature effects with no ties to this site. See `src/kit/README.md`.

**Other hosts.** To use Cloudflare Pages or Netlify instead: build command `npm run build`, output `out`, the same environment variables, and the host's deploy hook URL in admin Settings → Publishing. `public/_headers` holds the headers for those hosts; on Firebase they're in `firebase.json`.

| What | Where |
| --- | --- |
| Design tokens | `src/app/globals.css` |
| Signature effects | `src/kit/` |
| Public pages | `src/app/(site)/` |
| Admin | `src/app/admin/`, `src/components/admin/` |
| Client galleries | `src/app/gallery/`, `src/components/ClientGalleryView.tsx` |
| Content types (= Firestore collections) | `src/content/types.ts` |
| Starter content | `src/content/site.ts` |
| Build-time content loading | `src/lib/content.ts` |
| Hosting config and headers | `firebase.json` |
| Security rules | `firestore.rules` |
| Deploy / CI | `.github/workflows/deploy.yml`, `ci.yml` |
