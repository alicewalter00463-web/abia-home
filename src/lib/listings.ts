export type ListingCategory = "rent" | "commercial" | "sale" | "land";
export type City = "Umuahia" | "Aba";
export type CommercialSpaceType = "shop" | "office" | "other";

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
  /** Explicit type and room count supplied by the lister; never inferred from photos/title. */
  commercialSpaceType?: CommercialSpaceType;
  shopRooms?: number;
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
  bedrooms?: 1 | 2 | 3 | 4 | 5;
  shopRooms?: 1 | 2 | 3 | 4;
  maxBudget?: number;
};

export function filterListings(listings: Listing[], filters: ListingFilters): Listing[] {
  const query = filters.query?.trim().toLowerCase() ?? "";
  return listings.filter((l) => {
    if (filters.category && filters.category !== "all" && l.category !== filters.category) return false;
    if (filters.city && filters.city !== "all" && l.city !== filters.city) return false;
    if (filters.maxBudget !== undefined && l.price > filters.maxBudget) return false;
    if (filters.bedrooms !== undefined) {
      if (l.category !== "rent" && l.category !== "sale") return false;
      if (filters.bedrooms === 5 ? (l.bedrooms ?? 0) < 5 : l.bedrooms !== filters.bedrooms) return false;
    }
    if (filters.shopRooms !== undefined) {
      if (l.category !== "commercial" || l.commercialSpaceType !== "shop") return false;
      if (filters.shopRooms === 4 ? (l.shopRooms ?? 0) < 4 : l.shopRooms !== filters.shopRooms) return false;
    }
    if (query) {
      const haystack = `${l.title} ${l.area} ${l.city}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
}

export function closestBudgetListings(
  listings: Listing[],
  maxBudget: number,
  filters: Omit<ListingFilters, "maxBudget"> = {},
  limit = 5,
): Listing[] {
  if (!Number.isFinite(maxBudget) || maxBudget < 0 || limit <= 0) return [];
  return filterListings(listings, filters)
    .filter((listing) => Number.isFinite(listing.price) && listing.price >= 0)
    .sort((a, b) => Math.abs(a.price - maxBudget) - Math.abs(b.price - maxBudget))
    .slice(0, limit);
}

export function formatNaira(amount: number): string {
  return `₦${amount.toLocaleString("en-NG")}`;
}
