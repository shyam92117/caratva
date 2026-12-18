import type { Metadata, Viewport } from "next";
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/latin-500-italic.css";
import "@fontsource/cormorant-garamond/latin-600.css";
import "@fontsource/instrument-sans/400.css";
import "@fontsource/instrument-sans/500.css";
import "@fontsource/tiro-devanagari-hindi/devanagari-400.css";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Concierge } from "@/components/Concierge";

export const metadata: Metadata = {
  metadataBase: new URL("https://caratva.web.app"),
  title: { default: "Caratva: certified diamonds and natural gems", template: "%s | Caratva" },
  description: "Certified natural diamonds, laboratory-grown diamonds and natural astrology gems, each with its report, its story and a price you can read line by line.",
  openGraph: { siteName: "Caratva", locale: "en_IN", type: "website" },
  icons: { icon: "/icon.svg" },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = { themeColor: "#0b0a09", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>
        <a href="#main" className="skip">Skip to content</a>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
        <Concierge />
      </body>
    </html>
  );
}
