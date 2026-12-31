"use client";
import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useRouter, usePathname } from "@/i18n/routing";
import HomeComponent from "@/components/home/HomeComponent";
import { WelcomeDialog } from "@/components/home/WelcomeDialog";
import {
  filtersToSearchParams,
  sanitizeVenueFilters,
} from "@/lib/venue-filters";
import type { Venue } from "@/hooks/use-venues";

type HomeFilters = {
  selectedCountry: string;
  selectedCity: string;
  selectedCategory: string;
  searchQuery: string;
};

function HomeParamsSync({
  onChange,
}: {
  onChange: (next: HomeFilters) => void;
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const sp = new URLSearchParams(searchParams?.toString() ?? "");
    const selectedCategory = sp.get("type") || "all";
    const selectedCountry = sp.get("country") || "all";
    const selectedCity = sp.get("city") || "all";
    const searchQuery = sp.get("q") || "";

    const sanitized = sanitizeVenueFilters({
      country: selectedCountry,
      city: selectedCity,
      category: selectedCategory,
    });

    if (sanitized.country !== selectedCountry || sanitized.city !== selectedCity) {
      const nextParams = filtersToSearchParams(sanitized, sp);
      nextParams.delete("page");
      const query = nextParams.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
      return;
    }

    onChange({
      selectedCountry,
      selectedCity,
      selectedCategory,
      searchQuery,
    });
  }, [searchParams, pathname, router, onChange]);

  return null;
}

const HomeClient = ({
  initialVenues,
  initialTotal,
  initialPage = 1,
  initialCountryCounts,
  initialCityCounts,
}: {
  initialVenues?: Venue[];
  initialTotal?: number;
  initialPage?: number;
  initialCountryCounts?: Record<string, number>;
  initialCityCounts?: Record<string, number>;
}) => {
  const [isWelcomeDialogOpen, setWelcomeDialogOpen] = useState(false);
  const [filters, setFilters] = useState<HomeFilters>({
    selectedCountry: "all",
    selectedCity: "all",
    selectedCategory: "all",
    searchQuery: "",
  });

  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    try {
      const hasSeenWelcome = sessionStorage.getItem("hasSeenWelcomeDialog");
      if (!hasSeenWelcome) {
        const timer = setTimeout(() => {
          setWelcomeDialogOpen(true);
          sessionStorage.setItem("hasSeenWelcomeDialog", "true");
        }, 1500);
        return () => clearTimeout(timer);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleClearFilters = useCallback(() => {
    const nextParams =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search)
        : new URLSearchParams();
    nextParams.delete("country");
    nextParams.delete("city");
    nextParams.delete("type");
    nextParams.delete("page");
    const query = nextParams.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }, [pathname, router]);

  const handleSearchChange = useCallback(
    (query: string) => {
      const newParams =
        typeof window !== "undefined"
          ? new URLSearchParams(window.location.search)
          : new URLSearchParams();
      if (query) {
        newParams.set("q", query);
      } else {
        newParams.delete("q");
      }
      newParams.delete("page");
      const newUrl = newParams.toString()
        ? `${pathname}?${newParams.toString()}`
        : pathname;
      router.replace(newUrl, { scroll: false });
    },
    [pathname, router]
  );

  return (
    <>
      <Suspense fallback={null}>
        <HomeParamsSync onChange={setFilters} />
      </Suspense>
      <HomeComponent
        selectedCategory={filters.selectedCategory}
        selectedCountry={filters.selectedCountry}
        selectedCity={filters.selectedCity}
        searchQuery={filters.searchQuery}
        onClearFilters={handleClearFilters}
        onSearchChange={handleSearchChange}
        initialVenues={initialVenues}
        initialTotal={initialTotal}
        initialPage={initialPage}
        initialCountryCounts={initialCountryCounts}
        initialCityCounts={initialCityCounts}
      />
      <WelcomeDialog
        open={isWelcomeDialogOpen}
        onOpenChange={setWelcomeDialogOpen}
      />
    </>
  );
};

export default HomeClient;
