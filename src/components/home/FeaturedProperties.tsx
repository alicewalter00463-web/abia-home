import { FavouriteButton } from "@/components/site/FavouriteButton";
import { ViewingButton } from "@/components/site/Viewings";
import { ReportButton } from "@/components/site/ReportButton";
import { useState } from "react";

import { inputClass } from "@/components/site/AuthShell";
import { ListingCard, useListings, type Listing } from "@/components/site/ListingCards";
import { Button } from "@/components/ui/button";
import { CATEGORY_LABELS, type ListingCategory, type ListingFilters } from "@/lib/listings";

function categoryOf(item: Listing): ListingCategory {
  if (item.category === "land") return "land";
  if (item.category === "commercial") return "commercial";
  return item.purpose === "sale" ? "sale" : "rent";
}

export function FeaturedProperties({
  filters,
  onClear,
}: {
  filters: ListingFilters;
  onClear: () => void;
}) {
  const { items, error } = useListings({ status: "approved" });
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const [beds, setBeds] = useState("");
  const { category = "all", city = "all" } = filters;
  const query = filters.query?.trim().toLowerCase() ?? "";
  const results = items.filter(
    (l) =>
      (category === "all" || categoryOf(l) === category) &&
      (city === "all" || l.city === city) &&
      (!min || Number(l.price) >= Number(min)) &&
      (!max || Number(l.price) <= Number(max)) &&
      (!beds || (l.bedrooms ?? 0) >= Number(beds)) &&
      `${l.title} ${l.area} ${l.city}`.toLowerCase().includes(query),
  );
  const isFiltered = category !== "all" || city !== "all" || query !== "" || !!(min || max || beds);
  const clearAll = () => {
    setMin("");
    setMax("");
    setBeds("");
    onClear();
  };

  return (
    <section id="featured" className="bg-secondary/60 py-20 sm:py-28">
      <div className="container-page">
        <p className="eyebrow text-terracotta">Properties</p>
        <h2 className="mt-4 text-4xl font-medium text-charcoal sm:text-5xl">
          {category === "all" ? "Latest properties" : CATEGORY_LABELS[category]}
        </h2>
        {isFiltered && (
          <Button variant="outline-forest" size="sm" className="mt-4 rounded-full" onClick={clearAll}>
            Show all
          </Button>
        )}
        <div className="mt-6 grid max-w-2xl grid-cols-2 gap-2 sm:grid-cols-3">
          <input type="number" min="0" aria-label="Minimum price" placeholder="Min price ₦" className={inputClass} value={min} onChange={(e) => setMin(e.target.value)} />
          <input type="number" min="0" aria-label="Maximum price" placeholder="Max price ₦" className={inputClass} value={max} onChange={(e) => setMax(e.target.value)} />
          <select aria-label="Bedrooms" className={`${inputClass} col-span-2 sm:col-span-1`} value={beds} onChange={(e) => setBeds(e.target.value)}>
            <option value="">Any bedrooms</option>
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>{n}+ bedrooms</option>
            ))}
          </select>
        </div>
        {error && <p role="alert" className="mt-6">Properties could not be loaded. Please try again.</p>}
        {!error && results.length === 0 && (
          <p className="mt-6">
            {isFiltered ? "No properties match your search." : "No properties are listed yet. Check back soon."}
          </p>
        )}
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((item) => (
            <ListingCard key={item.id} item={item}>
              <a
                className="inline-block font-semibold text-forest underline"
                href={`https://wa.me/${item.whatsapp.replace(/^\+/, "").replace(/^0/, "234")}`}
                target="_blank"
                rel="noreferrer"
              >
                Contact on WhatsApp
              </a>
              <ViewingButton listingId={item.id} />
              <FavouriteButton listingId={item.id} />
              <ReportButton listingId={item.id} />
            </ListingCard>
          ))}
        </div>
      </div>
    </section>
  );
}
