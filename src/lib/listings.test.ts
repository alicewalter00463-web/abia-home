import { describe, expect, it } from "vitest";

import { closestBudgetListings, filterListings, type Listing } from "./listings";

const base = { image: "", isDemo: true as const, price: 1 };
const sample: Listing[] = [
  { ...base, id: "a", title: "Duplex", category: "sale", city: "Umuahia", area: "Ehimiri", bedrooms: 4, price: 85_000_000 },
  { ...base, id: "b", title: "Shop", category: "commercial", city: "Aba", area: "Faulks Road", commercialSpaceType: "shop", shopRooms: 2, price: 500_000 },
  { ...base, id: "c", title: "Plot", category: "land", city: "Aba", area: "Osisioma", price: 9_500_000 },
  { ...base, id: "d", title: "Two bedroom flat", category: "rent", city: "Umuahia", area: "World Bank", bedrooms: 2, price: 450_000 },
  { ...base, id: "e", title: "Large shop", category: "commercial", city: "Umuahia", area: "Mission Hill", commercialSpaceType: "shop", shopRooms: 4, price: 750_000 },
];

describe("filterListings", () => {
  it("filters by category", () => expect(filterListings(sample, { category: "land" }).map((l) => l.id)).toEqual(["c"]));
  it("filters by city", () => expect(filterListings(sample, { city: "Aba" }).map((l) => l.id)).toEqual(["b", "c"]));
  it("matches area keywords case-insensitively", () => expect(filterListings(sample, { query: "faulks" }).map((l) => l.id)).toEqual(["b"]));
  it("returns everything for all categories and cities", () => expect(filterListings(sample, { category: "all", city: "all" })).toHaveLength(5));
  it("filters by exact bedroom count", () => expect(filterListings(sample, { bedrooms: 2 }).map((l) => l.id)).toEqual(["d"]));
  it("treats five bedrooms as five or more", () => expect(filterListings(sample, { bedrooms: 5 }).map((l) => l.id)).toEqual([]));
  it("filters shops by room count and excludes offices or unknown counts", () => expect(filterListings(sample, { category: "commercial", shopRooms: 2 }).map((l) => l.id)).toEqual(["b"]));
  it("treats four shop rooms as four or more", () => expect(filterListings(sample, { shopRooms: 4 }).map((l) => l.id)).toEqual(["e"]));
  it("returns nearest prices when exact budget has no match, preserving other filters", () => {
    expect(closestBudgetListings(sample, 600_000, { city: "Umuahia" }).map((l) => l.id)).toEqual(["e", "d"]);
  });
  it("rejects invalid budgets", () => expect(closestBudgetListings(sample, -1)).toEqual([]));
});
