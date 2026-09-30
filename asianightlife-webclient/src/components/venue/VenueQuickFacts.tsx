"use client";

import { useTranslations } from "next-intl";
import { Clock, DollarSign, MapPin, Tag, Phone } from "lucide-react";

interface VenueQuickFactsProps {
  venue: {
    name: string;
    category: string;
    address: string;
    phone?: string;
    price: string;
    hours: string | Record<string, string>;
    country: string;
  };
}

function formatHours(hours: string | Record<string, string>): string {
  if (typeof hours === "string") return hours || "—";
  const entries = Object.entries(hours);
  if (!entries.length) return "—";
  return entries.map(([day, time]) => `${day}: ${time}`).join(" · ");
}

export function VenueQuickFacts({ venue }: VenueQuickFactsProps) {
  const t = useTranslations("venue.quickFacts");

  const rows = [
    { icon: Tag, label: t("category"), value: venue.category },
    { icon: DollarSign, label: t("startingPrice"), value: venue.price || t("contactConcierge") },
    { icon: Clock, label: t("hours"), value: formatHours(venue.hours) },
    { icon: MapPin, label: t("address"), value: venue.address || venue.country },
    {
      icon: Phone,
      label: t("booking"),
      value: venue.phone ? `${venue.phone} · WhatsApp 24/7` : "WhatsApp +65 8266 8669",
    },
  ];

  return (
    <section
      className="card-elevated p-6 rounded-xl"
      aria-labelledby="quick-facts-heading"
      itemScope
      itemType="https://schema.org/LocalBusiness"
    >
      <h2 id="quick-facts-heading" className="text-lg font-bold mb-4 font-headline">
        {t("title")}
      </h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <caption className="sr-only">{t("title")}</caption>
          <tbody>
            {rows.map(({ icon: Icon, label, value }) => (
              <tr key={label} className="border-b border-border/40 last:border-0">
                <th
                  scope="row"
                  className="py-3 pr-4 text-left font-medium text-muted-foreground whitespace-nowrap align-top w-[40%]"
                >
                  <span className="inline-flex items-center gap-2">
                    <Icon className="h-4 w-4 shrink-0" aria-hidden />
                    {label}
                  </span>
                </th>
                <td className="py-3 text-foreground align-top">{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
