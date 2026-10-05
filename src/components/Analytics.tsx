import Script from "next/script";

// Loads analytics after the page is idle so it never competes with the first paint.
// Umami (recommended): cookieless, free up to 100k events/month, no consent banner needed.
// GA4 (optional): set NEXT_PUBLIC_GA_ID if the client already uses Google Analytics.
const UMAMI_ID = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;
const UMAMI_SRC = process.env.NEXT_PUBLIC_UMAMI_SRC || "https://cloud.umami.is/script.js";
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

export default function Analytics() {
  return (
    <>
      {UMAMI_ID && <Script src={UMAMI_SRC} data-website-id={UMAMI_ID} strategy="lazyOnload" />}
      {GA_ID && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="lazyOnload" />
          <Script id="ga-init" strategy="lazyOnload">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());gtag('config','${GA_ID}');`}
          </Script>
        </>
      )}
    </>
  );
}
