"use client";
import { useCallback, useMemo, useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "@/i18n/routing";
import { useTranslations } from 'next-intl';
import { ArrowLeft, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { VenueGallery } from "@/components/venue/VenueGallery";
import { VenueInfo } from "@/components/venue/VenueInfo";
import { VenueLogo } from "@/components/venue/VenueLogo";
import { RelatedVenues } from "@/components/venue/RelatedVenues";
import { PageBreadcrumbBar } from "@/components/layout/Breadcrumbs";
import { venueBreadcrumbs } from "@/lib/breadcrumbs";
import { Skeleton } from "@/components/ui/skeleton";
import { generateSlug } from "@/lib/slug-utils";
import type { VenueRecord } from "@/lib/venue-server";
import type { Venue } from "@/hooks/use-venues";
import type { VenueFaqItem } from "@/lib/venue-schema";
import { getVenueUrl } from "@/lib/venue-url";

// Dynamic imports for heavy components - only load when needed
const VenueImageMasonry = dynamic(
  () => import("@/components/venue/VenueImageMasonry").then((mod) => ({ default: mod.VenueImageMasonry })),
  {
    loading: () => <Skeleton className="h-64 w-full rounded-lg" />,
    ssr: false, // Disable SSR for masonry layout
  }
);

const VisitUsMap = dynamic(
  () => import("@/components/venue/VisitUsMap").then((mod) => ({ default: mod.VisitUsMap })),
  {
    loading: () => <Skeleton className="h-96 w-full rounded-lg" />,
  }
);

const VenueReviews = dynamic(
  () => import("@/components/venue/VenueReviews").then((mod) => ({ default: mod.VenueReviews })),
  { loading: () => <Skeleton className="h-48 w-full rounded-xl" /> }
);

const BookingForm = dynamic(
  () => import("@/components/venue/BookingForm").then((mod) => ({ default: mod.BookingForm })),
  { loading: () => null }
);

const VenueDetailClient = ({
  id,
  cityCode,
  initialVenue,
  initialRelatedVenues,
  faqItems,
}: {
  id: string;
  cityCode?: string;
  initialVenue?: VenueRecord;
  initialRelatedVenues?: Venue[];
  faqItems?: VenueFaqItem[];
}) => {
  const t = useTranslations();
  const [apiVenue, setApiVenue] = useState<any>(initialVenue ?? null);
  const [loadStatus, setLoadStatus] = useState<"loading" | "done">(initialVenue ? "done" : "loading");
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();

  useEffect(() => {
    if (typeof window !== "undefined") {
      setSearchQuery(new URLSearchParams(window.location.search).get("q") || "");
    }
  }, []);

  useEffect(() => {
    if (!id) return;
    if (initialVenue) return;

    let cancelled = false;
    setLoadStatus("loading");
    setApiVenue(null);

    const fetchVenue = async () => {
      try {
        const response = await fetch(`/api/venues/${id}`, { cache: "no-store" });
        if (!response.ok) {
          if (!cancelled) setApiVenue(null);
          return;
        }
        const data = await response.json();
        if (!cancelled && data?.id) {
          setApiVenue(data);
        } else if (!cancelled) {
          setApiVenue(null);
        }
      } catch {
        if (!cancelled) setApiVenue(null);
      } finally {
        if (!cancelled) setLoadStatus("done");
      }
    };

    fetchVenue();
    return () => {
      cancelled = true;
    };
  }, [id, initialVenue]);

  const handleSearchChange = (query: string) => {
    const newParams =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search)
        : new URLSearchParams();
    if (query) {
      newParams.set("q", query);
    } else {
      newParams.delete("q");
    }
    const qs = newParams.toString();
    router.push(qs ? `/?${qs}` : "/");
  };

  const venue = useMemo(() => {
    if (loadStatus !== "done") return null;

    if (apiVenue) {
      return {
        ...apiVenue,
        id: String(apiVenue.id),
        slug: apiVenue.slug || generateSlug(apiVenue.name),
        phone: apiVenue.phone || "",
        rating: Number(apiVenue.rating || 4.8),
        status: apiVenue.status === "closed" ? "closed" : "open",
        amenities: [
          "Free Wifi",
          "Parking",
          "Premium Sound",
          "VIP Rooms",
          "Card Payment",
        ],
        hours:
          typeof apiVenue.hours === "string"
            ? apiVenue.hours
            : "Check with venue",
        description: apiVenue.description || "No description available",
        mapEmbedUrl: apiVenue.mapEmbedUrl,
        country: apiVenue.country || "Unknown",
        updated_at: apiVenue.updated_at ?? null,
      };
    }

    return null;
  }, [id, apiVenue, loadStatus]);

  const handleShare = useCallback(async () => {
    if (typeof window === "undefined" || !venue) return;

    const shareData = {
      title: venue.name,
      text: t('venue.discover', { venueName: venue.name, address: venue.address }),
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(window.location.href);
        alert(t('bookingForm.linkCopied'));
      }
    } catch (error) {
      console.error("Share failed:", error);
      try {
        await navigator.clipboard.writeText(window.location.href);
        alert(t('bookingForm.shareFailed'));
      } catch (copyError) {
        console.error("Copying to clipboard failed:", copyError);
        alert(t('bookingForm.couldNotShare'));
      }
    }
  }, [venue]);

  const [bookingOpen, setBookingOpen] = useState(false);

  if (loadStatus === "loading") {
    return (
      <div className="min-h-screen bg-background">
        <Header searchQuery={searchQuery} onSearchChange={handleSearchChange} />
        <main className="container py-8 px-4 sm:px-8">
          <Skeleton className="mb-6 h-10 w-48" />
          <Skeleton className="mb-8 h-72 w-full rounded-xl" />
          <div className="grid gap-4">
            <Skeleton className="h-6 w-full max-w-md" />
            <Skeleton className="h-6 w-full max-w-lg" />
            <Skeleton className="h-32 w-full" />
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!venue) {
    return (
      <div className="min-h-screen bg-background">
        <Header searchQuery={searchQuery} onSearchChange={handleSearchChange} />
        <main className="container py-16 px-4 text-center">
          <p className="text-lg text-muted-foreground mb-6">{t("venue.notFound")}</p>
          <Button variant="default" onClick={() => router.push("/")}>
            {t("venue.backToHome")}
          </Button>
        </main>
        <Footer />
      </div>
    );
  }

  const galleryImages = [venue.main_image_url, ...(venue.images || [])].filter(Boolean);

  const venuePath = getVenueUrl({
    slug: venue.slug,
    name: venue.name,
    country: venue.country,
    address: venue.address,
  });

  return (
    <div className="min-h-screen bg-background">
      <Header searchQuery={searchQuery} onSearchChange={handleSearchChange} />
      <PageBreadcrumbBar
        items={venueBreadcrumbs(
          { name: venue.name, country: venue.country },
          venuePath,
          {
            home: t("common.home"),
            countries: t("breadcrumbs.countries"),
          }
        )}
      />

      <main id="main-content" className="container py-8 px-4 sm:px-8">
        {/* Actions */}
        <div className="flex items-center justify-between mb-8">
          <Button 
            variant="ghost" 
            className="gap-2"
            onClick={() => {
              // Navigate về trang chủ, VenueGrid sẽ tự động restore page từ sessionStorage
              try {
                const savedUrl = sessionStorage.getItem('scrollRestoreReferrer');
                if (savedUrl) {
                  // Navigate đến URL đã lưu (có thể có page parameter)
                  router.push(savedUrl);
                } else {
                  // Nếu không có URL đã lưu, navigate về trang chủ
                  router.push('/');
                }
              } catch (error) {
                // Fallback về trang chủ nếu có lỗi
                router.push('/');
              }
            }}
          >
            <ArrowLeft className="h-4 w-4" />
            {t('venue.backToHome')}
          </Button>

          <div className="flex gap-2">
            <Button variant="ghost" size="icon" onClick={handleShare} aria-label="Share venue">
              <Share2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <article id="venue-content" itemScope itemType="https://schema.org/LocalBusiness">
          {typeof venue.logo_url === "string" && venue.logo_url.trim() && (
            <div className="flex items-center gap-3 md:gap-4 mb-5">
              <VenueLogo src={venue.logo_url} venueName={venue.name} size={72} round eager />
              <p className="min-w-0 text-xl md:text-2xl font-bold font-headline leading-tight break-words">
                {venue.name}
              </p>
            </div>
          )}

          {/* Gallery Section */}
          <section className="mb-8" aria-label="Venue gallery">
            <VenueGallery images={galleryImages} venueName={venue.name} />
          </section>

          {/* Venue Info Section */}
          <section className="mb-12" aria-label="Venue information">
            <VenueInfo venue={venue} />
          </section>

          {/* Reviews Section */}
          <section className="mb-12" aria-label="Reviews">
            <VenueReviews venueName={venue.name} venueSlug={venue.slug} />
          </section>

          {/* Image Library Section */}
          <section className="card-elevated p-6 rounded-xl mb-12" aria-label="Image library">
            <h2 className="text-xl font-bold mb-4 font-headline">
              Image Library
            </h2>
            <VenueImageMasonry images={galleryImages} />
          </section>

          {/* Related Venues Section - Better for SEO with internal linking */}
          <section aria-label="Related venues" className="mt-8">
            <RelatedVenues
              currentVenueId={venue.id.toString()}
              category={venue.category}
              country={venue.country}
              initialLimit={6}
              initialVenues={initialRelatedVenues}
            />
          </section>

          {/* Visible FAQ Section (matches FAQPage JSON-LD) */}
          {faqItems && faqItems.length > 0 && (
            <section className="mt-10 card-elevated p-6 rounded-xl" aria-labelledby="venue-faq-heading">
              <h2 id="venue-faq-heading" className="text-xl font-bold mb-6 font-headline">
                Frequently Asked Questions
              </h2>
              <div className="space-y-4">
                {faqItems.map((faq, idx) => (
                  <div key={idx} className="border-b border-border/40 pb-4 last:border-0 last:pb-0">
                    <h3 className="font-semibold text-base mb-1.5">{faq.question}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{faq.answer}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Contact & Location Section */}
          <section className="mt-10" aria-label="Contact and location">
            <VisitUsMap
              address={venue.address}
              venueName={venue.name}
              country={venue.country}
              phone={venue.phone}
              mapEmbedUrl={venue.mapEmbedUrl}
              onOpenBooking={() => setBookingOpen(true)}
            />
          </section>
        </article>
      </main>

      <Footer />

      {/* Shared Booking Form for this detail page */}
      <BookingForm
        open={bookingOpen}
        onOpenChange={setBookingOpen}
        venueName={venue.name}
        venueAddress={venue.address}
      />
    </div>
  );
};

export default VenueDetailClient;
