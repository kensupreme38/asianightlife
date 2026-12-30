import { Inter, Space_Grotesk } from "next/font/google";
import "@/app/globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import Providers from "@/components/app/providers";
import { AuthProvider } from "@/contexts/auth-context";
import { AnalyticsScripts } from "@/components/analytics/AnalyticsScripts";
import { SITE_URL } from "@/lib/seo";
import { WHATSAPP_DISPLAY } from "@/lib/constants";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Asia Night Life",
  url: SITE_URL,
  logo: `${SITE_URL}/logo.jpg`,
  description:
    "Southeast Asia's nightlife booking concierge for verified KTVs, nightclubs, live houses and VIP lounges across Singapore, Vietnam, Thailand and Malaysia.",
  contactPoint: {
    "@type": "ContactPoint",
    telephone: WHATSAPP_DISPLAY.replace(/\s+/g, "-"),
    contactType: "customer service",
    availableLanguage: [
      "English",
      "Vietnamese",
      "Chinese",
      "Thai",
      "Korean",
      "Japanese",
      "Indonesian",
      "Russian",
    ],
    areaServed: ["SG", "VN", "TH", "MY", "KH"],
  },
  sameAs: [
    "https://t.me/asianightlifeanl",
    "https://youtube.com/@asianightlifeanl",
    "https://www.instagram.com/asianightlife.sg",
    "https://www.tiktok.com/@asianightlife.sg",
    "https://www.facebook.com/profile.php?id=61581713529692",
  ],
};

export function RootShell({
  lang = "en",
  children,
}: {
  lang?: string;
  children: React.ReactNode;
}) {
  return (
    <html lang={lang} suppressHydrationWarning>
      <body
        className={`${inter.variable} ${spaceGrotesk.variable} ${inter.className}`}
        suppressHydrationWarning
      >
        <Providers>
          <AuthProvider>
            <TooltipProvider>
              <Toaster />
              <Sonner />
              <AnalyticsScripts />
              {children}
            </TooltipProvider>
          </AuthProvider>
        </Providers>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema),
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){if('serviceWorker' in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){});});}})();`,
          }}
        />
      </body>
    </html>
  );
}
