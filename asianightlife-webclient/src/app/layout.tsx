import type { Metadata } from "next";
import { getSiteVerification, SITE_URL } from "@/lib/seo";

const ogImageUrl = `${SITE_URL}/opengraph-image`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Singapore & Asia Nightlife Booking | Asia Night Life",
  description:
    "Book verified KTVs, clubs, live houses & VIP lounges in Singapore, Vietnam, Thailand & Malaysia. 24/7 WhatsApp concierge.",
  authors: [{ name: "Asia Night Life Platform" }],
  keywords:
    "ktv, club, live house, booking, karaoke, nightlife, singapore, vietnam, thailand, malaysia",
  icons: {
    icon: "/favicon.ico",
    apple: "/logo.jpg",
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Asia Night Life",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: getSiteVerification(),
  openGraph: {
    title: "Singapore & Asia Nightlife Booking | Asia Night Life",
    description:
      "Book verified KTVs, clubs, live houses & VIP lounges across Southeast Asia.",
    type: "website",
    url: SITE_URL,
    locale: "en_SG",
    siteName: "Asia Night Life",
    images: [{ url: ogImageUrl, width: 1200, height: 630, alt: "Asia Night Life" }],
  },
  twitter: {
    card: "summary_large_image",
    site: "@asianightlife.sg",
    creator: "@asianightlife.sg",
    images: [ogImageUrl],
  },
  category: "entertainment",
  classification: "Business Directory",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: "cover" as const,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
