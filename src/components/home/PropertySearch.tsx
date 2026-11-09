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
  const [category, setCategory] = useState<NonNullable<ListingFilters["category"]>>(
    initial.category ?? "all",
  );
  const [city, setCity] = useState<NonNullable<ListingFilters["city"]>>(initial.city ?? "all");
  const [query, setQuery] = useState(initial.query ?? "");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSearch({ category, city, query });
  };

  return (
    <form
      onSubmit={submit}
      role="search"
      aria-label="Search properties"
      className="rounded-3xl border border-border/60 bg-card p-3 shadow-float sm:p-4"
    >
      <div
        role="tablist"
        aria-label="Property type"
        className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-3 [scrollbar-width:none]"
      >
        {TABS.map((tab) => {
          const active = category === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setCategory(tab.value)}
              className={cn(
                "shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-all",
                active
                  ? "bg-forest text-on-dark shadow-soft"
                  : "text-muted-foreground hover:bg-secondary hover:text-charcoal",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="grid gap-2 sm:grid-cols-[1.6fr_1fr_auto]">
        <label className="flex h-14 items-center gap-3 rounded-2xl bg-secondary px-4 focus-within:ring-2 focus-within:ring-ring">
          <Search className="size-5 shrink-0 text-gold" />
          <span className="sr-only">Keyword or neighbourhood</span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Neighbourhood, street or estate"
            className="w-full bg-transparent text-[0.95rem] text-charcoal outline-none placeholder:text-muted-foreground"
          />
        </label>

        <Select value={city} onValueChange={(v) => setCity(v as NonNullable<ListingFilters["city"]>)}>
          <SelectTrigger
            aria-label="City"
            className="h-14 gap-3 rounded-2xl border-0 bg-secondary px-4 text-[0.95rem] text-charcoal shadow-none"
          >
            <MapPin className="size-5 shrink-0 text-gold" />
            <span className="flex-1 text-left">
              <SelectValue placeholder="City" />
            </span>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All of Abia</SelectItem>
            {CITIES.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button type="submit" variant="terracotta" className="h-14 rounded-2xl px-8 text-base font-semibold">
          <Search /> Search
        </Button>
      </div>
    </form>
  );
}
