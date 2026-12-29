import { ReportButton } from "@/components/site/ReportButton";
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
  const { category = "all", city = "all" } = filters;
  const query = filters.query?.trim().toLowerCase() ?? "";
  const results = items.filter(
    (l) =>
      (category === "all" || categoryOf(l) === category) &&
      (city === "all" || l.city === city) &&
      `${l.title} ${l.area} ${l.city}`.toLowerCase().includes(query),
  );
  const isFiltered = category !== "all" || city !== "all" || query !== "";

  return (
    <section id="featured" className="bg-secondary/60 py-20 sm:py-28">
      <div className="container-page">
        <p className="eyebrow text-terracotta">Properties</p>
        <h2 className="mt-4 text-4xl font-medium text-charcoal sm:text-5xl">
          {category === "all" ? "Latest properties" : CATEGORY_LABELS[category]}
        </h2>
        {isFiltered && (
          <Button variant="outline-forest" size="sm" className="mt-4 rounded-full" onClick={onClear}>
            Show all
          </Button>
        )}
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
              <ReportButton listingId={item.id} />
            </ListingCard>
          ))}
        </div>
      </div>
    </section>
  );
}
