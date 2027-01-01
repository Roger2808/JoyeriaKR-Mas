import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Marcellus } from "next/font/google";
import { siteUrl } from "@/ui/shared/site";
import "./globals.css";

const body = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-body" });
const engraved = Marcellus({ subsets: ["latin"], weight: "400", variable: "--font-engraved" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "KR Joyería y más", template: "%s | KR Joyería y más" },
  description: "Collares, pulseras, anillos y aretes. Elige tu pieza y pídela por WhatsApp.",
  openGraph: {
    siteName: "KR Joyería y más",
    locale: "es_GT",
    type: "website",
    images: ["/products/solitaire-ring.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "light dark",
  // Needed for env(safe-area-inset-*) to report the iPhone notch and home bar.
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${body.variable} ${engraved.variable}`}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
