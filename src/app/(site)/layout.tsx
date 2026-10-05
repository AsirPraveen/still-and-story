import { getContent } from "@/lib/content";
import Motion from "@/components/Motion";
import Intro from "@/components/Intro";
import Nav from "@/components/Nav";
import FrameCounter from "@/components/FrameCounter";
import MobileBar from "@/components/MobileBar";
import Analytics from "@/components/Analytics";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { settings } = await getContent();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: settings.name,
    description: `Wedding, portrait and film photography by ${settings.photographer}`,
    url: settings.siteUrl,
    email: settings.email,
    telephone: `+${settings.phone}`,
    areaServed: "India",
    address: { "@type": "PostalAddress", addressLocality: settings.city, addressCountry: "IN" },
    sameAs: [`https://instagram.com/${settings.instagram}`, settings.youtube].filter(Boolean),
  };

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:bg-paper focus:px-4 focus:py-2 focus:text-ink">
        Skip to content
      </a>
      <Intro name={settings.name} />
      <Nav name={settings.name} announcement={settings.announcement} />
      <main id="main">{children}</main>
      <FrameCounter />
      <MobileBar phone={settings.phone} />
      <Motion accent={settings.accent} />
      <Analytics />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
