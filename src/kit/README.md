# Cinematic kit

The signature effects from this site, packaged so the next client project (photographer, wedding films, architecture, a restaurant with great photos) can reuse them in an afternoon. No dependency on this site's content or Firebase.

| Effect | What it does | Pieces |
| --- | --- | --- |
| Aperture intro | A 6-blade iris opens onto the page, once per session; pure CSS so it never delays the first paint | `ApertureIntro`, `.intro*` |
| Develop reveal | Photos arrive grey and soft, then warm and sharpen like a print in the tray | `.develop` + `data-reveal` |
| Rack focus | Headlines pull focus from blurred to sharp as they enter | `.rack`, `.hero-rack` |
| Rise | Small text fades up into place, with optional `--d` delay | `.rise`, `.hero-rise` |
| Frame counter | Scroll progress as "FRAME 07 / 36" | `FrameCounter` |
| Contact sheet | Sprocket edges and a red grease-pencil circle on hover (on touch: on featured frames) | `.sprockets`, `GreasePencil`, `.frame`, `.select` |
| Golden-hour accent | `--accent` follows the visitor's time of day | `currentLight()`, `applyAccent()` |
| Film grain | Subtle animated grain overlay (off on phones) | `.grain` |

All of it respects `prefers-reduced-motion`.

## Requirements

Next.js (App Router) + Tailwind CSS 4. The components use a few theme colours: `paper`, `accent` and the fonts `font-display` / `font-mono`, plus the `.label` utility. Define them like this site's `src/app/globals.css`:

```css
@import "tailwindcss";
@import "./kit/cinematic.css";

:root { --ink: #0b0a09; --paper: #efe9df; --accent: #d29b5b; --grease: #c8352b; --ease: cubic-bezier(0.22, 1, 0.36, 1); }
@theme inline { --color-ink: var(--ink); --color-paper: var(--paper); --color-accent: var(--accent); --color-grease: var(--grease); }
```

Every CSS value has a fallback, so the effects still work if a token is missing.

## Usage

```tsx
// app/layout.tsx (server component is fine)
import { ApertureIntro, FrameCounter } from "@/kit";

<body>
  <ApertureIntro title="Studio Name" />
  <main id="main">{children}</main>
  <FrameCounter total={36} />
  <Motion /> {/* a client component that calls useReveal(pathname) and applyAccent() */}
</body>
```

```tsx
// Reveal on scroll: put data-reveal on a wrapper; effects inside it trigger once it's in view.
<div data-reveal>
  <h2 className="rack">Selected work</h2>
  <p className="rise" style={{ "--d": "120ms" } as React.CSSProperties}>…</p>
  <div className="develop"><img … /></div>
</div>

// Hero text that waits for the aperture to open:
<h1 className="hero-rack">Light, kept.</h1>
<p className="hero-rise" style={{ "--d": "0.6s" } as React.CSSProperties}>…</p>

// Contact sheet frame:
<li data-reveal className="select">            {/* "select" = circled on touch screens */}
  <a className="frame relative block">
    <div className="sprockets" />
    <div className="relative overflow-hidden"><img … /><GreasePencil className="absolute inset-0 h-full w-full" /></div>
    <div className="sprockets" />
  </a>
</li>
```

```tsx
// Golden-hour accent (client side)
useEffect(() => applyAccent(/* optional fixed colour */), []);
currentLight().name; // "Golden hour"
```

## Copying to a new project

Copy the `src/kit/` folder, add the CSS import and tokens above, and you're done. It could also be published as a private npm package later; it has no imports outside this folder except React.
