export type ListingCategory = "rent" | "commercial" | "sale" | "land";
export type City = "Umuahia" | "Aba";

export type Listing = {
  id: string;
  title: string;
  category: ListingCategory;
  city: City;
  area: string;
  price: number;
  /** "year" for annual rent, undefined for outright sale */
  pricePeriod?: "year";
  bedrooms?: number;
  bathrooms?: number;
  size?: string;
  image: string;
  /** Every listing in this stage is demonstration content, never a real property. */
  isDemo: true;
};

export const CATEGORY_LABELS: Record<ListingCategory, string> = {
  rent: "Houses for rent",
  commercial: "Commercial rentals",
  sale: "Houses for sale",
  land: "Land for sale",
};

export const CITIES: City[] = ["Umuahia", "Aba"];

export type ListingFilters = {
  category?: ListingCategory | "all";
  city?: City | "all";
  query?: string;
};

export function filterListings(listings: Listing[], filters: ListingFilters): Listing[] {
  const query = filters.query?.trim().toLowerCase() ?? "";
  return listings.filter((l) => {
    if (filters.category && filters.category !== "all" && l.category !== filters.category) {
      return false;
    }
    if (filters.city && filters.city !== "all" && l.city !== filters.city) return false;
    if (query) {
      const haystack = `${l.title} ${l.area} ${l.city}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
}

export function formatNaira(amount: number): string {
  return `₦${amount.toLocaleString("en-NG")}`;
}
