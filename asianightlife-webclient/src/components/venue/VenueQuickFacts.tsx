"use client";

import { useTranslations } from "next-intl";
import { Clock, DollarSign, MapPin, Tag, Phone, Calendar } from "lucide-react";

interface VenueQuickFactsProps {
  venue: {
    name: string;
    category: string;
    address: string;
    phone?: string;
    price: string;
    hours: string | Record<string, string>;
    country: string;
    updated_at?: string | null;
  };
}

function formatHours(hours: string | Record<string, string>): string {
  if (typeof hours === "string") return hours || "—";
  const entries = Object.entries(hours);
  if (!entries.length) return "—";
  return entries.map(([day, time]) => `${day}: ${time}`).join(" · ");
}

function formatUpdatedDate(raw?: string | null): { iso: string; display: string } | null {
  if (!raw) return null;
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return null;
  return {
    iso: d.toISOString(),
    display: d.toISOString().slice(0, 10),
  };
}

export function VenueQuickFacts({ venue }: VenueQuickFactsProps) {
  const t = useTranslations("venue.quickFacts");
  const tVenue = useTranslations("venue");
  const updated = formatUpdatedDate(venue.updated_at);

  const rows = [
    { icon: Tag, label: t("category"), value: venue.category },
    { icon: DollarSign, label: t("startingPrice"), value: venue.price || t("contactConcierge") },
    { icon: Clock, label: t("hours"), value: formatHours(venue.hours) },
    { icon: MapPin, label: t("address"), value: venue.address || venue.country },
    {
      icon: Phone,
      label: t("booking"),
      value: venue.phone ? `${venue.phone} · WhatsApp 24/7` : "WhatsApp +65 8591 8191",
    },
  ];

  return (
    <section
      className="card-elevated p-6 rounded-xl"
      aria-labelledby="quick-facts-heading"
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
      {updated && (
        <p className="mt-4 pt-3 border-t border-border/40 text-xs text-muted-foreground flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden />
          <time dateTime={updated.iso}>
            {tVenue("lastUpdated", { date: updated.display })}
          </time>
        </p>
      )}
    </section>
  );
}
