# Still & Story

[![CI](https://github.com/AsirPraveen/still-and-story/actions/workflows/ci.yml/badge.svg)](https://github.com/AsirPraveen/still-and-story/actions/workflows/ci.yml)

Cinematic portfolio and booking site for a photographer, hosted on Firebase Hosting. It includes a private admin panel, client galleries with album proofing, an instant quote estimator, live availability, a journal and city pages. It's a static Next.js site, using Firebase and Cloudinary free tiers, with no backend server.

- **Run:** `npm install && npm run dev` → http://localhost:3000 (admin at `/admin`)
- **Test:** `npm run test:e2e` (Playwright + Firebase emulators)
- **Set up and go live:** see [SETUP.md](SETUP.md)
- **Deploy:** push to `main`, or press Publish in the admin (GitHub Actions → Firebase Hosting)
- **Reusable effects:** [src/kit](src/kit/README.md)
