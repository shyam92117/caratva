import type { Metadata, Viewport } from "next";
import "@fontsource/playfair-display/latin-500.css";
import "@fontsource/playfair-display/latin-500-italic.css";
import "@fontsource/playfair-display/latin-600.css";
import "@fontsource/manrope/latin-400.css";
import "@fontsource/manrope/latin-500.css";
import "@fontsource/manrope/latin-600.css";
import "@fontsource/tiro-devanagari-hindi/devanagari-400.css";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Sparkles } from "@/components/Sparkles";

export const metadata: Metadata = {
  metadataBase: new URL("https://caratva.web.app"),
  title: { default: "Caratva: high jewellery, made once for one owner", template: "%s | Caratva" },
  description: "High jewellery in natural diamonds and gems, made to order in Mumbai. We find the stone, mine it if we must, and make a piece that is never made again.",
  openGraph: { siteName: "Caratva", locale: "en_IN", type: "website" },
  icons: { icon: "/icon.svg" },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = { themeColor: "#1e0825", colorScheme: "dark", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>
        <Sparkles />
        <a href="#main" className="skip">Skip to content</a>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
