import type { Metadata, Viewport } from "next";
import { Fraunces, Inter_Tight, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { getContent } from "@/lib/content";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  style: ["normal", "italic"],
  axes: ["SOFT", "opsz"],
});
const interTight = Inter_Tight({ subsets: ["latin"], variable: "--font-inter-tight" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", weight: ["400"] });

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getContent();
  const description =
    settings.seoDescription ||
    `Weddings, portraits and films by ${settings.photographer}. Based in ${settings.city}, travelling across India. ${settings.tagline}`;
  return {
    metadataBase: new URL(settings.siteUrl),
    title: {
      default: `${settings.name} — Wedding & portrait photographer in ${settings.city}`,
      template: `%s — ${settings.name}`,
    },
    description,
    openGraph: { type: "website", siteName: settings.name, locale: "en_IN", description },
    twitter: { card: "summary_large_image" },
  };
}

export const viewport: Viewport = {
  themeColor: "#0b0a09",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fraunces.variable} ${interTight.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
