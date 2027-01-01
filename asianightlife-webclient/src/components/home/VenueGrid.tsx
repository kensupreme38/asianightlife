"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { LazyVenueCard } from "@/components/home/LazyVenueCard";
import { useVenues, type Venue } from "@/hooks/use-venues";
import { SearchX, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";
import { Link, useRouter, usePathname } from "@/i18n/routing";
import { VenueGridSkeleton } from "@/components/ui/loading-states";

interface VenueGridProps {
  selectedCountry: string;
  selectedCity: string;
  selectedCategory: string;
  searchQuery: string;
  onClearFilters?: () => void;
  /** City/country/category landing pages should not inherit ?page= from homepage navigation */
  ignoreUrlPage?: boolean;
  initialVenues?: Venue[];
  initialTotal?: number;
  initialPage?: number;
  /** Base path for static ISR pagination routes (e.g. "" for /page/2, "/singapore-nightlife" for /singapore-nightlife/page/2) */
  paginationBasePath?: string;
}

const ITEMS_PER_PAGE = 12;

const getFiltersKey = (country: string, city: string, category: string, query: string) => {
  return `venue_${country}_${city}_${category}_${query}`;
};

export const VenueGrid = ({
  selectedCountry,
  selectedCity,
  selectedCategory,
  searchQuery,
  onClearFilters,
  ignoreUrlPage = false,
  initialVenues,
  initialTotal,
  initialPage = 1,
  paginationBasePath,
}: VenueGridProps) => {
  const t = useTranslations();
  const isMobile = useIsMobile();
  const router = useRouter();
  const pathname = usePathname();
  const [jumpPage, setJumpPage] = useState<string>("");
  const previousFiltersRef = useRef<string>("");
  const [currentPage, setCurrentPage] = useState<number>(initialPage >= 1 ? initialPage : 1);

  const currentFiltersKey = getFiltersKey(
    selectedCountry,
    selectedCity,
    selectedCategory,
    searchQuery
  );

  const { venues, totalCount, isLoading, isRefreshing } = useVenues({
    selectedCountry,
    selectedCity,
    selectedCategory,
    searchQuery,
    page: currentPage,
    pageSize: ITEMS_PER_PAGE,
    initialVenues,
    initialTotal,
  });

  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);

  // Sync page from URL on mount / browser back-forward without triggering CSR bailout
  useEffect(() => {
    if (ignoreUrlPage || typeof window === "undefined") return;
    const syncFromLocation = () => {
      const sp = new URLSearchParams(window.location.search);
      const pageFromUrl = sp.get("page");
      if (pageFromUrl) {
        const pageNum = parseInt(pageFromUrl, 10);
        if (!isNaN(pageNum) && pageNum >= 1) {
          setCurrentPage(pageNum);
          return;
        }
      }
      try {
        const savedPage = sessionStorage.getItem("homePageNumber");
        const referrer = sessionStorage.getItem("scrollRestoreReferrer");
        if (referrer && referrer.startsWith("/venue/") && savedPage) {
          const pageNum = parseInt(savedPage, 10);
          if (!isNaN(pageNum) && pageNum >= 1) {
            setCurrentPage(pageNum);
          }
          sessionStorage.removeItem("homePageNumber");
        }
      } catch {
        // Ignore storage errors
      }
    };
    syncFromLocation();
    window.addEventListener("popstate", syncFromLocation);
    return () => window.removeEventListener("popstate", syncFromLocation);
  }, [ignoreUrlPage]);

  // Reset to page 1 when filters change
  useEffect(() => {
    const prevKey = previousFiltersRef.current;
    if (prevKey && prevKey !== currentFiltersKey) {
      setCurrentPage(1);
      if (!ignoreUrlPage && typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        params.delete("page");
        const newUrl = params.toString() ? `${pathname}?${params.toString()}` : pathname;
        router.replace(newUrl, { scroll: false });
      }
    }
    previousFiltersRef.current = currentFiltersKey;
  }, [currentFiltersKey, pathname, router, ignoreUrlPage]);

  useEffect(() => {
    if (isLoading) return;
    if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(1);
    } else if (totalPages === 0 && currentPage !== 1) {
      setCurrentPage(1);
    }
  }, [totalPages, currentPage, isLoading]);

  const previousPageRef = useRef(currentPage);
  useEffect(() => {
    if (ignoreUrlPage) return;
    if (previousPageRef.current !== currentPage && previousPageRef.current > 0) {
      const countrySelector = document.getElementById("country-selector");
      if (!countrySelector) return;

      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      const offsetTop = countrySelector.getBoundingClientRect().top + scrollTop;
      const lenis = (
        window as Window & {
          lenis?: { scrollTo: (y: number, opts: { immediate: boolean; duration: number }) => void };
        }
      ).lenis;
      if (lenis) {
        lenis.scrollTo(offsetTop, { immediate: false, duration: 0.6 });
      } else {
        window.scrollTo({ top: offsetTop, behavior: "smooth" });
      }
    }
    previousPageRef.current = currentPage;
  }, [currentPage, ignoreUrlPage]);

  const buildPageHref = useCallback(
    (page: number) => {
      if (paginationBasePath !== undefined) {
        const base = paginationBasePath === "/" ? "" : paginationBasePath;
        const target = page <= 1 ? (base || "/") : `${base}/page/${page}`;
        const params =
          typeof window !== "undefined"
            ? new URLSearchParams(window.location.search)
            : new URLSearchParams();
        params.delete("page");
        const qs = params.toString();
        return qs ? `${target}?${qs}` : target;
      }
      const params =
        typeof window !== "undefined"
          ? new URLSearchParams(window.location.search)
          : new URLSearchParams();
      if (page <= 1) {
        params.delete("page");
      } else {
        params.set("page", String(page));
      }
      const qs = params.toString();
      return qs ? `${pathname}?${qs}` : pathname;
    },
    [pathname, paginationBasePath]
  );

  const handlePageChange = (page: number, e?: React.MouseEvent) => {
    if (paginationBasePath !== undefined && page >= 1 && page <= totalPages) {
      // Let native <Link> navigation route to the ISR /page/N URL when triggered by click
      if (!e) {
        router.push(buildPageHref(page));
      }
      return;
    }
    if (e) e.preventDefault();
    if (page >= 1 && page <= totalPages) {
      if (typeof window !== "undefined") {
        (window as any).__isPaginationChange = true;
      }
      setCurrentPage(page);
      if (!ignoreUrlPage) {
        router.replace(buildPageHref(page), { scroll: false });
      }
      setTimeout(() => {
        if (typeof window !== "undefined") {
          (window as any).__isPaginationChange = false;
        }
      }, 1000);
    }
  };

  const handleJumpToPage = () => {
    const pageNum = parseInt(jumpPage, 10);
    if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= totalPages) {
      handlePageChange(pageNum);
      setJumpPage("");
    }
  };

  const handleJumpKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleJumpToPage();
    }
  };

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxVisible = isMobile ? 3 : 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else if (isMobile) {
      if (currentPage === 1) {
        pages.push(1, 2);
        if (totalPages > 2) {
          pages.push("ellipsis");
          pages.push(totalPages);
        }
      } else if (currentPage === totalPages) {
        pages.push(1);
        if (totalPages > 2) pages.push("ellipsis");
        pages.push(totalPages - 1, totalPages);
      } else {
        pages.push(1);
        if (currentPage > 2) pages.push("ellipsis");
        pages.push(currentPage - 1, currentPage, currentPage + 1);
        if (currentPage < totalPages - 1) pages.push("ellipsis");
        pages.push(totalPages);
      }
    } else {
      pages.push(1);
      if (currentPage <= 3) {
        for (let i = 2; i <= 4; i++) pages.push(i);
        pages.push("ellipsis", totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push("ellipsis");
        for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
      } else {
        pages.push("ellipsis", currentPage - 1, currentPage, currentPage + 1, "ellipsis", totalPages);
      }
    }

    // Remove duplicate pages and redundant ellipses at either end.
    const numbers = Array.from(
      new Set(pages.filter((page): page is number => typeof page === "number"))
    )
      .filter((page) => page >= 1 && page <= totalPages)
      .sort((a, b) => a - b);
    const result: (number | string)[] = [];
    numbers.forEach((page, index) => {
      if (index > 0) {
        const previous = numbers[index - 1];
        if (page - previous === 2) result.push(previous + 1);
        else if (page - previous > 2) result.push("ellipsis");
      }
      result.push(page);
    });
    return result;
  };

  return (
    <section className="md:py-12 py-6">
      <div className="md:container px-3">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold mb-2 font-headline">
              <span className="gradient-text">{t("venue.featuredVenues")}</span>
            </h2>
            <p className="text-muted-foreground">
              {isLoading && venues.length === 0 ? (
                <span className="inline-block h-4 w-40 animate-pulse rounded bg-muted" />
              ) : totalCount === 1 ? (
                t("home.venuesFound", { count: totalCount })
              ) : (
                t("home.venuesFoundPlural", { count: totalCount })
              )}
              {!isLoading && totalPages > 1 && (
                <span className="ml-2 text-sm">
                  ({t("home.showing", { showing: venues.length, total: totalCount })} - Page{" "}
                  {currentPage} of {totalPages})
                </span>
              )}
            </p>
          </div>
        </div>
        {isLoading && venues.length === 0 ? (
          <VenueGridSkeleton count={ITEMS_PER_PAGE} />
        ) : venues.length > 0 ? (
          <>
            <div
              className={cn(
                "grid grid-cols-2 lg:grid-cols-3 gap-6 items-stretch transition-opacity duration-200",
                isRefreshing && "opacity-70 pointer-events-none"
              )}
              aria-busy={isRefreshing}
            >
              {venues.map((venue) => (
                <div key={venue.id} className="h-full">
                  <LazyVenueCard venue={venue} />
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <nav
                role="navigation"
                aria-label="pagination"
                className="flex flex-col items-center mt-8 gap-4"
              >
                <ul className="flex flex-row items-center gap-1 flex-wrap justify-center">
                  <li>
                    {currentPage > 1 ? (
                      <Button
                        variant="outline"
                        size={isMobile ? "icon" : "default"}
                        className={cn(isMobile ? "h-9 w-9" : "gap-1 pl-2.5")}
                        aria-label="Previous page"
                        asChild
                      >
                        <Link
                          href={buildPageHref(currentPage - 1)}
                          onClick={(e) => handlePageChange(currentPage - 1, e)}
                        >
                          <ChevronLeft className="h-4 w-4" />
                          {!isMobile && <span>Previous</span>}
                        </Link>
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        size={isMobile ? "icon" : "default"}
                        disabled
                        className={cn(isMobile ? "h-9 w-9" : "gap-1 pl-2.5")}
                        aria-label="Previous page"
                      >
                        <ChevronLeft className="h-4 w-4" />
                        {!isMobile && <span>Previous</span>}
                      </Button>
                    )}
                  </li>

                  {getPageNumbers().map((page, index, arr) => {
                    if (page === "ellipsis") {
                      const prevPage = index > 0 ? arr[index - 1] : "start";
                      const nextPage = index < arr.length - 1 ? arr[index + 1] : "end";
                      return (
                        <li key={`ellipsis-${prevPage}-${nextPage}-${index}`}>
                          <span className="flex h-9 w-9 items-center justify-center text-muted-foreground">
                            <span className="sr-only">More pages</span>
                            <span>...</span>
                          </span>
                        </li>
                      );
                    }

                    const pageNum = page as number;
                    return (
                      <li key={`page-${pageNum}`}>
                        <Button
                          variant={currentPage === pageNum ? "outline" : "ghost"}
                          size="icon"
                          className={cn(
                            "h-9 w-9 text-sm",
                            currentPage === pageNum && "border-primary"
                          )}
                          asChild
                        >
                          <Link
                            href={buildPageHref(pageNum)}
                            aria-current={currentPage === pageNum ? "page" : undefined}
                            onClick={(e) => handlePageChange(pageNum, e)}
                          >
                            {pageNum}
                          </Link>
                        </Button>
                      </li>
                    );
                  })}

                  <li>
                    {currentPage < totalPages ? (
                      <Button
                        variant="outline"
                        size={isMobile ? "icon" : "default"}
                        className={cn(isMobile ? "h-9 w-9" : "gap-1 pr-2.5")}
                        aria-label="Next page"
                        asChild
                      >
                        <Link
                          href={buildPageHref(currentPage + 1)}
                          onClick={(e) => handlePageChange(currentPage + 1, e)}
                        >
                          {!isMobile && <span>Next</span>}
                          <ChevronRight className="h-4 w-4" />
                        </Link>
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        size={isMobile ? "icon" : "default"}
                        disabled
                        className={cn(isMobile ? "h-9 w-9" : "gap-1 pr-2.5")}
                        aria-label="Next page"
                      >
                        {!isMobile && <span>Next</span>}
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    )}
                  </li>
                </ul>

                {totalPages > 5 && (
                  <div
                    className={cn(
                      "flex items-center gap-2",
                      isMobile
                        ? "flex-col w-full px-4 pt-2 border-t"
                        : "ml-4 pl-4 border-l"
                    )}
                  >
                    <span
                      className={cn(
                        "text-sm text-muted-foreground",
                        isMobile ? "text-center" : "whitespace-nowrap"
                      )}
                    >
                      {t("home.goToPage", { defaultValue: "Go to page" })}:
                    </span>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        min="1"
                        max={totalPages}
                        value={jumpPage}
                        onChange={(e) => setJumpPage(e.target.value)}
                        onKeyDown={handleJumpKeyPress}
                        placeholder={currentPage.toString()}
                        className={cn("h-9 text-center", isMobile ? "w-16" : "w-20")}
                      />
                      <Button
                        variant="outline"
                        size="default"
                        onClick={handleJumpToPage}
                        disabled={
                          !jumpPage ||
                          parseInt(jumpPage, 10) < 1 ||
                          parseInt(jumpPage, 10) > totalPages
                        }
                        className="h-9 px-3"
                      >
                        {t("home.go", { defaultValue: "Go" })}
                      </Button>
                    </div>
                  </div>
                )}
              </nav>
            )}
          </>
        ) : (
          <div className="text-center py-12">
            <SearchX className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">{t("home.noVenuesFound")}</h3>
            <p className="text-muted-foreground mb-6">{t("home.tryAdjustingFilters")}</p>
            {onClearFilters && (
              <Button variant="outline" onClick={onClearFilters}>
                {t("home.clearFilters")}
              </Button>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
