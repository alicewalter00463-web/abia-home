import heroImage from "@/assets/hero-residence.jpg";
import type { ListingFilters } from "@/lib/listings";

import { PropertySearch } from "./PropertySearch";

export function Hero({
  searchKey,
  filters,
  onSearch,
}: {
  searchKey: number;
  filters: ListingFilters;
  onSearch: (filters: ListingFilters) => void;
}) {
  return (
    <section id="top" className="relative">
      <div className="relative isolate flex min-h-[92svh] items-end overflow-hidden bg-forest-deep pb-36 pt-32 sm:min-h-[88vh] sm:pb-44">
        <img
          src={heroImage}
          alt="Contemporary African residence with terracotta brick and timber louvres at golden hour"
          width={1920}
          height={1280}
          fetchPriority="high"
          className="absolute inset-0 -z-10 size-full animate-slow-zoom object-cover object-[70%_center]"
        />
        <div className="absolute inset-0 -z-10 bg-hero-scrim" aria-hidden="true" />

        <div className="container-page">
          <p className="eyebrow animate-rise text-gold">Abia State · Umuahia, then Aba</p>
          <h1
            className="mt-5 max-w-3xl animate-rise text-[2.75rem] leading-[1.02] font-medium text-on-dark sm:text-6xl lg:text-7xl"
            style={{ animationDelay: "120ms" }}
          >
            Find. Verify.
            <br />
            <em className="font-normal text-gold">Move in.</em>
          </h1>
          <p
            className="mt-6 max-w-lg animate-rise text-base leading-relaxed text-on-dark-muted sm:text-lg"
            style={{ animationDelay: "240ms" }}
          >
            Homes, shops and land across Abia State — presented clearly, checked carefully, and made
            easy to act on.
          </p>
        </div>
      </div>

      <div className="container-page relative z-10 -mt-28 sm:-mt-32">
        <div className="mx-auto max-w-4xl animate-rise" style={{ animationDelay: "360ms" }}>
          <PropertySearch key={searchKey} initial={filters} onSearch={onSearch} />
        </div>
      </div>
    </section>
  );
}
