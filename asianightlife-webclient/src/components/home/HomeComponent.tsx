"use client";
import { memo } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { HeroBanner } from "@/components/home/HeroBanner";
import { CountrySelector } from "@/components/home/CountrySelector";
import { VenueGrid } from "@/components/home/VenueGrid";
import { CitiesSection } from "@/components/home/CitiesSection";
import { LazyBookingGuide } from "@/components/lazy/BookingGuide";
import type { Venue } from "@/hooks/use-venues";

type HomeComponentProps = {
  selectedCountry: string;
  selectedCity: string;
  selectedCategory: string;
  searchQuery: string;
  onClearFilters?: () => void;
  onSearchChange: (query: string) => void;
  initialVenues?: Venue[];
  initialTotal?: number;
  initialPage?: number;
  initialCountryCounts?: Record<string, number>;
  initialCityCounts?: Record<string, number>;
};

const HomeComponent = memo(
  ({
    selectedCountry,
    selectedCity,
    selectedCategory,
    searchQuery,
    onClearFilters,
    onSearchChange,
    initialVenues,
    initialTotal,
    initialPage = 1,
    initialCountryCounts,
    initialCityCounts,
  }: HomeComponentProps) => {
    return (
      <div className="min-h-screen bg-background">
        <Header searchQuery={searchQuery} onSearchChange={onSearchChange} />
        <main id="main-content">
          <section aria-label="Hero banner">
            <HeroBanner />
          </section>
          <section aria-label="Country and category selector">
            <CountrySelector
              selectedCountry={selectedCountry}
              selectedCity={selectedCity}
              selectedCategory={selectedCategory}
              initialCountryCounts={initialCountryCounts}
            />
          </section>
          <section id="venue-listings" aria-label="Venue listings">
            <VenueGrid
              selectedCountry={selectedCountry}
              selectedCity={selectedCity}
              selectedCategory={selectedCategory}
              searchQuery={searchQuery}
              onClearFilters={onClearFilters}
              initialVenues={initialVenues}
              initialTotal={initialTotal}
              initialPage={initialPage}
              paginationBasePath=""
            />
          </section>
          <CitiesSection initialCityCounts={initialCityCounts} />
          <LazyBookingGuide />
        </main>
        <Footer />
      </div>
    );
  }
);

HomeComponent.displayName = "HomeComponent";

export default HomeComponent;
