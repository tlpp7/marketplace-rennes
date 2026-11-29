import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { site, isLive } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
 ...(isLive ? { metadataBase: new URL(site.url), alternates: { canonical: "/" } } : {}),
 title: { default: "Renn'Fripes — Seconde main & dépôt-vente à Rennes", template: "%s | Renn'Fripes" },
 description: site.description,
 robots: { index: isLive, follow: isLive },
 openGraph: {
  type: "website",
  locale: "fr_FR",
  siteName: site.name,
  title: "Renn'Fripes — Seconde main & dépôt-vente à Rennes",
  description: site.description,
  ...(isLive ? { url: site.url } : {}),
 },
};
export default function RootLayout({children}:{children:React.ReactNode}){
 return <html lang="fr"><body><Header/>{children}<Footer/></body></html>;
}
