"use client";
import { Link } from "@/i18n/routing";
import Image from "next/image";
import { useState } from "react";
import { useLocale, useTranslations } from 'next-intl';
import { localizedCategoryName } from "@/lib/seo-i18n/listing-overrides";
import { CITIES } from "@/lib/cities";
import { CountryFlag } from "@/components/ui/country-flag";
import { WHATSAPP_URL, TELEGRAM_URL } from "@/lib/constants";

const FOOTER_CATEGORIES = [
  { slug: "sky-bar", name: "Sky Bar" },
  { slug: "night-market", name: "Night Market" },
  { slug: "spa", name: "Spa & Osen" },
  { slug: "breakfast", name: "Breakfast" },
  { slug: "supper", name: "Late-Night Supper" },
  { slug: "hotel", name: "Hotel" },
  { slug: "restaurants", name: "Restaurants" },
];

export const Footer = () => {
  const t = useTranslations();
  const locale = useLocale();
  const [logoError, setLogoError] = useState(false);

  const socialLinks: Array<{
    name: string;
    icon: string;
    href: string;
    className?: string;
  }> = [
    {
      name: "Telegram",
      icon: "https://upload.wikimedia.org/wikipedia/commons/8/82/Telegram_logo.svg",
      href: "https://t.me/asianightlifeanl",
    },
    {
      name: "YouTube",
      icon: "https://cdn-icons-png.flaticon.com/128/3670/3670147.png",
      href: "https://youtube.com/@asianightlifeanl",
    },
    {
      name: "Instagram",
      icon: "https://cdn-icons-png.flaticon.com/128/15707/15707749.png",
      href: "https://www.instagram.com/asianightlife.sg?igsh=MWZzdjUzN21uZG00Yg==",
    },
    {
      name: "TikTok",
      icon: "https://cdn-icons-png.flaticon.com/128/4782/4782345.png",
      href: "https://www.tiktok.com/@asianightlife.sg?_t=ZS-90Sk98gy6Se&_r=1",
    },
    {
      name: "Facebook",
      icon: "https://cdn-icons-png.flaticon.com/128/5968/5968764.png",
      href: "https://www.facebook.com/profile.php?id=61581713529692&mibextid=ZbWKwL",
    },
  ];

  return (
    <footer className="border-t border-border/40 bg-secondary/20">
      <div className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center space-x-2 mb-4">
              {logoError ? (
                <div className="bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-xs object-cover rounded" style={{ width: 32, height: 32 }}>
                  ANL
                </div>
              ) : (
                <Image
                  src="/logo.jpg"
                  alt="Asia Night Life Logo"
                  width={32}
                  height={32}
                  className="object-cover rounded"
                  onError={() => setLogoError(true)}
                  loading="lazy"
                />
              )}
              <span className="font-bold text-xl gradient-text">
                Asia Night Life
              </span>
            </div>
            <p className="text-muted-foreground mb-4">
              {t('footer.brandDescription')}
            </p>
          </div>

          {/* Cities */}
          <div>
            <h3 className="font-semibold mb-4">{t('footer.exploreCities').toUpperCase()}</h3>
            <ul className="space-y-2 text-sm">
              {CITIES.map((city) => (
                <li key={city.slug}>
                  <Link href={`/${city.slug}`} className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-2">
                    <CountryFlag country={city.countryCode} size={18} />
                    {city.name}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-4 space-y-2 text-sm">
              <Link href="/guides" className="text-muted-foreground hover:text-primary block">{t('footer.wikiGuides')}</Link>
              <Link href="/blog" className="text-muted-foreground hover:text-primary block">{t('footer.blog')}</Link>
              <Link href="/trips" className="text-muted-foreground hover:text-primary block">{t('footer.tripPackages')}</Link>
              <Link href="/book" className="text-muted-foreground hover:text-primary block">{t('footer.bookNow')}</Link>
              <Link href="/dj" prefetch={false} className="text-muted-foreground hover:text-primary block">{t('common.djVoting')}</Link>
            </div>
          </div>

          {/* Contact Booking */}
          <div>
            <h3 className="font-semibold mb-4">{t('common.contactBooking').toUpperCase()}</h3>
            <p className="text-muted-foreground text-sm mb-4">
              {t('footer.contactUsNow')}
            </p>
            <div className="flex flex-col gap-3">
              {/* WhatsApp */}
              <Link
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-3 p-3 rounded-lg hover:bg-muted/50 transition-colors group"
              >
                <Image
                  src="https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg"
                  alt="WhatsApp"
                  width={40}
                  height={40}
                  className="rounded-full"
                />
                <div>
                  <p className="font-semibold">WhatsApp</p>
                  <p className="text-sm text-muted-foreground">+65 8591 8191</p>
                </div>
              </Link>

              {/* Telegram */}
              <Link
                href={TELEGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-3 p-3 rounded-lg hover:bg-muted/50 transition-colors group"
              >
                <Image
                  src="https://upload.wikimedia.org/wikipedia/commons/8/82/Telegram_logo.svg"
                  alt="Telegram"
                  width={40}
                  height={40}
                  className="rounded-full"
                />
                <div>
                  <p className="font-semibold">Telegram</p>
                  <p className="text-sm text-muted-foreground">@asianightlifeanl</p>
                </div>
              </Link>
            </div>
          </div>

          {/* Connect with us */}
          <div>
            <h3 className="font-semibold mb-4">{t('common.connectWithUs').toUpperCase()}</h3>
            <p className="text-muted-foreground text-sm mb-4">
              {t('footer.followUs')}
            </p>
            <div className="flex flex-wrap gap-3">
              {socialLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Image
                    src={link.icon}
                    alt={link.name}
                    width={40}
                    height={40}
                    className={`rounded-full shadow-lg hover:scale-110 transition-transform ${
                      link.className || ""
                    }`}
                  />
                </Link>
              ))}
            </div>
          </div>

          {/* Legal & Trust */}
          <div>
            <h3 className="font-semibold mb-4">{t('footer.legal').toUpperCase()}</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/about" className="text-muted-foreground hover:text-primary transition-colors">
                  {t('footer.about')}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-muted-foreground hover:text-primary transition-colors">
                  {t('footer.contact')}
                </Link>
              </li>
              <li>
                <Link href="/booking-policy" className="text-muted-foreground hover:text-primary transition-colors">
                  {t('footer.bookingPolicy')}
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-muted-foreground hover:text-primary transition-colors">
                  {t('footer.terms')}
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-muted-foreground hover:text-primary transition-colors">
                  {t('footer.privacy')}
                </Link>
              </li>
            </ul>
            <p className="text-xs text-muted-foreground mt-4">
              {t('footer.copyright', { year: new Date().getFullYear() })}
            </p>
          </div>
        </div>

        <nav aria-label={t('breadcrumbs.categories')} className="mt-10 pt-6 border-t border-border/40">
          <ul className="flex flex-wrap gap-x-6 gap-y-3 text-sm">
            {FOOTER_CATEGORIES.map((category) => (
              <li key={category.slug}>
                <Link
                  href={"/categories/" + category.slug}
                  prefetch={false}
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  {localizedCategoryName(category.slug, category.name, locale)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
};
