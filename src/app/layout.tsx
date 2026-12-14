import type { Metadata } from "next";
import { Barlow_Condensed, JetBrains_Mono, Manrope, Modak } from "next/font/google";
import MotionProvider from "@/components/MotionProvider";
import MokaCursorDot from "@/components/MokaCursorDot";
import "./globals.css";

const displayCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-display",
  display: "swap",
});

const brandBubble = Modak({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-brand",
  display: "swap",
});

const bodySans = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const monoMeta = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "scava — Coffee. Court. Culture. | Specialty Café & Pickleball Nellore",
  description:
    "SCAVA Café & Pickleball in Kondayapalem, Nellore. Three floodlit outdoor pickleball courts (5 AM – 11 PM), specialty espresso, matcha, cold brew, boba tea, food & gelato.",
  alternates: {
    canonical: "https://www.scava.in/",
  },
  openGraph: {
    title: "scava — Coffee. Court. Culture.",
    description:
      "Not a cafe. Not just a court. A place for people in Nellore — three floodlit pickleball courts, specialty coffee, matcha, food, coaching and community mixers.",
    url: "https://www.scava.in/",
    type: "website",
  },
};

const localBusinessSchema = {
  "@context": "https://schema.org",
  "@type": ["CafeOrCoffeeShop", "SportsActivityLocation"],
  name: "SCAVA Café & Pickleball",
  legalName: "SRI VENKATESWARA GAMING AND CAFEYEE SERVICES",
  description:
    "Hybrid specialty café, three floodlit outdoor pickleball courts, coaching clinics, and community social venue in Nellore.",
  url: "https://www.scava.in/",
  telephone: "+91-81063-09567",
  email: "hello@scava.in",
  address: {
    "@type": "PostalAddress",
    streetAddress:
      "D. No. 26-12-1077/3 & 26-12-1077/4, Beside Bharat Petrol Bunk, Kondayapalem Road, Kondayapalem",
    addressLocality: "SPSR Nellore",
    addressRegion: "Andhra Pradesh",
    postalCode: "524004",
    addressCountry: "IN",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const safeJsonLd = JSON.stringify(localBusinessSchema).replace(/</g, "\\u003c");

  return (
    <html
      lang="en"
      className={`${displayCondensed.variable} ${brandBubble.variable} ${bodySans.variable} ${monoMeta.variable}`}
    >
      <body className="min-h-screen bg-[var(--color-taupe)] text-[var(--color-cream)]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-[var(--color-butter)] focus:px-5 focus:py-2.5 focus:text-sm focus:font-bold focus:text-[var(--color-espresso)]"
        >
          Skip to main content
        </a>
        <MotionProvider>
          <MokaCursorDot />
          {children}
        </MotionProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd }}
        />
      </body>
    </html>
  );
}
