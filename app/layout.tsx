import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Inter } from "next/font/google";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { Splash } from "@/components/layout/Splash";
import { splashScript } from "@/components/layout/splash-script";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { brand } from "@/lib/brand";
import { gym } from "@/lib/gym";
import { assertValidOffers } from "@/lib/schemas";
import { SITE_DESCRIPTION, SITE_TITLE } from "@/lib/seo";
import { allowIndexing, siteUrl } from "@/lib/site";
import "./globals.css";

// Fails the build with a plain message if an offer in lib/gym.ts is malformed.
assertValidOffers(gym.offers);

const display = Barlow_Condensed({
  weight: ["700"],
  subsets: ["latin"],
  variable: "--font-barlow-condensed",
  display: "swap",
});

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: SITE_TITLE,
    template: `%s | ${gym.name}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: gym.name,
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: gym.name,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  robots: allowIndexing ? { index: true, follow: true } : { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: brand.surfaceDark,
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: the inline splash script may add a class to <html> before hydration.
    <html lang="en-IN" className={`${display.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: splashScript }} />
      </head>
      <body>
        <Splash />
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <div id="nav-sentinel" aria-hidden="true" className="pointer-events-none absolute top-0 left-0 h-24 w-px" />
        <SmoothScroll />
        {/* The page brings its own chrome: the one-page top bar, dot rail, dock and footer (app/page.tsx). */}
        <MotionProvider>{children}</MotionProvider>
        <WhatsAppButton />
      </body>
    </html>
  );
}
