import { useState, type FormEvent } from "react";
import { MapPin, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CITIES, type ListingCategory, type ListingFilters } from "@/lib/listings";
import { cn } from "@/lib/utils";

const TABS: { value: ListingCategory | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "rent", label: "Rent" },
  { value: "sale", label: "Buy" },
  { value: "commercial", label: "Commercial" },
  { value: "land", label: "Land" },
];

export function PropertySearch({
  initial,
  onSearch,
}: {
  initial: ListingFilters;
  onSearch: (filters: ListingFilters) => void;
}) {
  const [category, setCategory] = useState<NonNullable<ListingFilters["category"]>>(initial.category ?? "all");
  const [city, setCity] = useState<NonNullable<ListingFilters["city"]>>(initial.city ?? "all");
  const [query, setQuery] = useState(initial.query ?? "");
  const [bedrooms, setBedrooms] = useState(String(initial.bedrooms ?? "any"));
  const [shopRooms, setShopRooms] = useState(String(initial.shopRooms ?? "any"));
  const [budget, setBudget] = useState(initial.maxBudget === undefined ? "" : String(initial.maxBudget));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSearch({
      category,
      city,
      query,
      ...(budget.trim() !== "" && Number.isFinite(Number(budget)) && Number(budget) >= 0 ? { maxBudget: Number(budget) } : {}),
      ...(category === "rent" || category === "sale"
        ? bedrooms === "any" ? {} : { bedrooms: Number(bedrooms) as 1 | 2 | 3 | 4 | 5 }
        : {}),
      ...(category === "commercial" && shopRooms !== "any"
        ? { shopRooms: Number(shopRooms) as 1 | 2 | 3 | 4 }
        : {}),
    });
  };

  return (
    <form onSubmit={submit} role="search" aria-label="Search properties" className="rounded-3xl border border-border/60 bg-card p-3 shadow-float sm:p-4">
      <div role="tablist" aria-label="Property type" className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-3 [scrollbar-width:none]">
        {TABS.map((tab) => {
          const active = category === tab.value;
          return (
            <button key={tab.value} type="button" role="tab" aria-selected={active} onClick={() => setCategory(tab.value)}
              className={cn("shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-all",
                active ? "bg-forest text-on-dark shadow-soft" : "text-muted-foreground hover:bg-secondary hover:text-charcoal")}>
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="grid gap-2 sm:grid-cols-[1.6fr_1fr_auto]">
        <label className="flex h-14 items-center gap-3 rounded-2xl bg-secondary px-4 focus-within:ring-2 focus-within:ring-ring">
          <Search className="size-5 shrink-0 text-gold" />
          <span className="sr-only">Keyword or neighbourhood</span>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Neighbourhood, street or estate"
            className="w-full bg-transparent text-[0.95rem] text-charcoal outline-none placeholder:text-muted-foreground" />
        </label>
        <Select value={city} onValueChange={(v) => setCity(v as NonNullable<ListingFilters["city"]>)}>
          <SelectTrigger aria-label="City" className="h-14 gap-3 rounded-2xl border-0 bg-secondary px-4 text-[0.95rem] text-charcoal shadow-none">
            <MapPin className="size-5 shrink-0 text-gold" />
            <span className="flex-1 text-left"><SelectValue placeholder="City" /></span>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All of Abia</SelectItem>
            {CITIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
        <Button type="submit" variant="terracotta" className="h-14 rounded-2xl px-8 text-base font-semibold">
          <Search /> Search
        </Button>
      </div>

      <label className="mt-3 flex flex-col gap-1 text-xs font-semibold text-muted-foreground">
        Maximum budget (₦)
        <input inputMode="numeric" type="number" min="0" step="1000" value={budget}
          onChange={(e) => setBudget(e.target.value)} placeholder="Enter your maximum budget"
          className="h-12 w-full rounded-xl border border-border bg-background px-3 text-sm text-charcoal" />
      </label>

      {(category === "rent" || category === "sale" || category === "commercial") && (
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {(category === "rent" || category === "sale") && (
            <label className="flex flex-col gap-1 text-xs font-semibold text-muted-foreground">
              Bedrooms
              <select value={bedrooms} onChange={(e) => setBedrooms(e.target.value)} className="h-12 rounded-xl border border-border bg-background px-3 text-sm text-charcoal">
                <option value="any">Any number</option>
                <option value="1">1 bedroom</option><option value="2">2 bedrooms</option>
                <option value="3">3 bedrooms</option><option value="4">4 bedrooms</option>
                <option value="5">5 or more bedrooms</option>
              </select>
            </label>
          )}
          {category === "commercial" && (
            <label className="flex flex-col gap-1 text-xs font-semibold text-muted-foreground">
              Shop rooms
              <select value={shopRooms} onChange={(e) => setShopRooms(e.target.value)} className="h-12 rounded-xl border border-border bg-background px-3 text-sm text-charcoal">
                <option value="any">Any number</option>
                <option value="1">1 room</option><option value="2">2 rooms</option>
                <option value="3">3 rooms</option><option value="4">4 or more rooms</option>
              </select>
            </label>
          )}
        </div>
      )}
    </form>
  );
}
