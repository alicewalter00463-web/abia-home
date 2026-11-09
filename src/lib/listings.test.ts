import { describe, expect, it } from "vitest";

import { filterListings, type Listing } from "./listings";

const base = { image: "", isDemo: true as const, price: 1 };
const sample: Listing[] = [
  { ...base, id: "a", title: "Duplex", category: "sale", city: "Umuahia", area: "Ehimiri" },
  { ...base, id: "b", title: "Shop", category: "commercial", city: "Aba", area: "Faulks Road" },
  { ...base, id: "c", title: "Plot", category: "land", city: "Aba", area: "Osisioma" },
];

describe("filterListings", () => {
  it("filters by category", () => {
    expect(filterListings(sample, { category: "land" }).map((l) => l.id)).toEqual(["c"]);
  });

  it("filters by city", () => {
    expect(filterListings(sample, { city: "Aba" }).map((l) => l.id)).toEqual(["b", "c"]);
  });

  it("matches the keyword against the area, case-insensitively", () => {
    expect(filterListings(sample, { query: "faulks" }).map((l) => l.id)).toEqual(["b"]);
  });

  it("returns everything for 'all'", () => {
    expect(filterListings(sample, { category: "all", city: "all" })).toHaveLength(3);
  });
});
