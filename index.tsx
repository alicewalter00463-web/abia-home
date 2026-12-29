import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";

import { CallToAction } from "@/components/home/CallToAction";
import { Categories } from "@/components/home/Categories";
import { FeaturedProperties } from "@/components/home/FeaturedProperties";
import { Hero } from "@/components/home/Hero";
import { HowItWorks } from "@/components/home/HowItWorks";
import { TrustSection } from "@/components/home/TrustSection";
import { LiveListings } from "@/components/site/ListingCards";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import type { ListingCategory, ListingFilters } from "@/lib/listings";

const TITLE = "AbiaHome — Find. Verify. Move in. | Property in Abia State";
const DESCRIPTION =
  "Find homes for rent, commercial spaces, houses and land for sale across Abia State — starting in Umuahia and expanding to Aba.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function scrollToFeatured() {
  requestAnimationFrame(() =>
    document.getElementById("featured")?.scrollIntoView({ behavior: "smooth" }),
  );
}

function Index() {
  const [filters, setFilters] = useState<ListingFilters>({ category: "all", city: "all" });
  // Bumping the key resets the search form when filters are cleared or set elsewhere.
  const [searchKey, setSearchKey] = useState(0);

  const search = (next: ListingFilters) => {
    setFilters(next);
    scrollToFeatured();
  };

  const selectCategory = (category: ListingCategory) => {
    setFilters((f) => ({ ...f, category }));
    setSearchKey((k) => k + 1);
    scrollToFeatured();
  };

  const clear = () => {
    setFilters({ category: "all", city: "all" });
    setSearchKey((k) => k + 1);
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <Hero searchKey={searchKey} filters={filters} onSearch={search} />
        <Categories onSelect={selectCategory} />
        <LiveListings />
        <FeaturedProperties filters={filters} onClear={clear} />
        <HowItWorks />
        <TrustSection />
        <CallToAction />
      </main>
      <SiteFooter />
    </div>
  );
}
