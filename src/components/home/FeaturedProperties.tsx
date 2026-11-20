import { Info, SearchX } from "lucide-react";

import { Reveal } from "@/components/site/Reveal";
import { Button } from "@/components/ui/button";
import { DEMO_LISTINGS } from "@/data/demo-listings";
import { CATEGORY_LABELS, filterListings, type ListingFilters } from "@/lib/listings";

import { PropertyCard } from "./PropertyCard";

export function FeaturedProperties({
  filters,
  onClear,
}: {
  filters: ListingFilters;
  onClear: () => void;
}) {
  const results = filterListings(DEMO_LISTINGS, filters);
  const isFiltered =
    (filters.category && filters.category !== "all") ||
    (filters.city && filters.city !== "all") ||
    !!filters.query?.trim() ||
    (filters.bedrooms !== undefined && filters.bedrooms !== "all") ||
    (filters.maxPrice !== undefined && filters.maxPrice !== "all") ||
    (filters.commercialType !== undefined && filters.commercialType !== "all");

  const summary = [
    filters.category && filters.category !== "all" ? CATEGORY_LABELS[filters.category] : null,
    filters.city && filters.city !== "all" ? filters.city : null,
    filters.query?.trim() ? `“${filters.query.trim()}”` : null,
    filters.bedrooms && filters.bedrooms !== "all" ? `${filters.bedrooms === 5 ? "5+" : filters.bedrooms} bedrooms` : null,
    filters.maxPrice && filters.maxPrice !== "all" ? `up to ₦${filters.maxPrice.toLocaleString("en-NG")}` : null,
    filters.commercialType && filters.commercialType !== "all" ? filters.commercialType : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <section id="featured" className="bg-secondary/60 py-20 sm:py-28">
      <div className="container-page">
        <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow text-terracotta">Featured</p>
            <h2 className="mt-4 text-4xl leading-tight font-medium text-charcoal sm:text-5xl">
              A preview of what's coming
            </h2>
          </div>
          {isFiltered && (
            <div className="flex items-center gap-3 text-sm">
              <span className="text-muted-foreground">
                {results.length} result{results.length === 1 ? "" : "s"} · {summary}
              </span>
              <Button variant="outline-forest" size="sm" className="rounded-full" onClick={onClear}>
                Clear
              </Button>
            </div>
          )}
        </Reveal>

        <Reveal delay={80}>
          <div
            role="note"
            className="mt-8 flex items-start gap-3 rounded-2xl border border-dashed border-gold bg-card p-4 text-sm leading-relaxed text-charcoal"
          >
            <Info className="mt-0.5 size-5 shrink-0 text-gold" />
            <p>
              <strong className="font-semibold">Demonstration content.</strong> These sample listings
              and photos show how AbiaHome will look. They are not real properties, have not been
              verified, and are not available to rent or buy.
            </p>
          </div>
        </Reveal>

        {results.length > 0 ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((listing, i) => (
              <Reveal key={listing.id} delay={(i % 3) * 90}>
                <PropertyCard listing={listing} />
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="mt-10 flex flex-col items-center rounded-3xl border border-border bg-card px-6 py-16 text-center">
            <SearchX className="size-10 text-gold" />
            <p className="mt-4 font-display text-2xl text-charcoal">No sample listings match</p>
            <p className="mt-2 max-w-sm text-sm text-muted-foreground">
              Try another area or property type.
            </p>
            <Button variant="forest" size="pill" className="mt-6" onClick={onClear}>
              Show all
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
