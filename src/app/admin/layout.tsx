import type { Metadata } from "next";
import Shell from "@/components/admin/Shell";

export const metadata: Metadata = {
  title: "Studio admin",
  robots: { index: false, follow: false },
  manifest: "/admin.webmanifest",
  appleWebApp: { capable: true, title: "Studio", statusBarStyle: "black-translucent" },
  icons: { apple: "/admin-icon-192.png" },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <Shell>{children}</Shell>;
}
