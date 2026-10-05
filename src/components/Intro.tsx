// Signature 1: an aperture iris that opens onto the site.
// Pure CSS (see .intro in globals.css), so it plays as soon as the page paints and never waits
// for JavaScript — the hero headline (the page's largest paint) stays fast on slow phones.
// The inline script marks repeat visits in the same session so the intro is skipped.

const r4 = (n: number) => Math.round(n * 1e4) / 1e4;
const HEX = Array.from({ length: 6 }, (_, i) => {
  const a = (Math.PI / 3) * i;
  return [r4(Math.cos(a)), r4(Math.sin(a))] as const;
});
const HEX_POINTS = HEX.map(([x, y]) => `${x},${y}`).join(" ");
// Each blade edge: start at vertex i+1 and continue outward along edge i.
const BLADES = HEX.map(([x1, y1], i) => {
  const [x2, y2] = HEX[(i + 1) % 6];
  return { x1: x2, y1: y2, x2: r4(x2 + (x2 - x1) * 8), y2: r4(y2 + (y2 - y1) * 8) };
});

const SKIP_SCRIPT = `try{var d=document.documentElement;if(sessionStorage.getItem('ss-intro')){d.dataset.intro='seen'}sessionStorage.setItem('ss-intro','1')}catch(e){}`;

export default function Intro({ name }: { name: string }) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: SKIP_SCRIPT }} />
      <div className="intro" aria-hidden>
        <svg className="absolute inset-0 h-full w-full" viewBox="-100 -100 200 200" preserveAspectRatio="xMidYMid slice">
          <defs>
            <mask id="aperture">
              <rect x="-400" y="-400" width="800" height="800" fill="white" />
              <polygon className="intro-iris" points={HEX_POINTS} fill="black" />
            </mask>
          </defs>
          <rect x="-400" y="-400" width="800" height="800" fill="var(--ink)" mask="url(#aperture)" />
          <g className="intro-iris">
            {BLADES.map((b, i) => (
              <line key={i} {...b} stroke="rgba(239,233,223,0.22)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            ))}
          </g>
        </svg>
        <div className="intro-label absolute inset-0 flex flex-col items-center justify-center gap-4">
          <span className="font-display text-2xl tracking-tight text-paper md:text-3xl">{name}</span>
          <span className="label">Developing</span>
          <span className="relative h-px w-28 overflow-hidden bg-paper/20">
            <span className="intro-bar absolute inset-0 bg-paper" />
          </span>
        </div>
      </div>
    </>
  );
}
