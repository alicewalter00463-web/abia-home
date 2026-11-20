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
  commercialType?: "shop" | "office" | "warehouse" | "other";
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
  bedrooms?: number | "all";
  maxPrice?: number | "all";
  commercialType?: "all" | "shop" | "office" | "warehouse" | "other";
};

export function filterListings(listings: Listing[], filters: ListingFilters): Listing[] {
  const query = filters.query?.trim().toLowerCase() ?? "";
  return listings.filter((l) => {
    if (filters.category && filters.category !== "all" && l.category !== filters.category) {
      return false;
    }
    if (filters.city && filters.city !== "all" && l.city !== filters.city) return false;
    if (filters.bedrooms && filters.bedrooms !== "all") {
      if (filters.bedrooms === 5 ? (l.bedrooms ?? 0) < 5 : l.bedrooms !== filters.bedrooms) return false;
    }
    if (filters.maxPrice && filters.maxPrice !== "all" && l.price > filters.maxPrice) return false;
    if (filters.category === "commercial" && filters.commercialType && filters.commercialType !== "all" && l.commercialType !== filters.commercialType) return false;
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
