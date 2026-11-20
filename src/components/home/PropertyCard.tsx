import { Bath, BedDouble, MapPin, Ruler, Store, Warehouse, BriefcaseBusiness } from "lucide-react";

import { Link } from "@tanstack/react-router";

import { CATEGORY_LABELS, formatNaira, type Listing } from "@/lib/listings";

export function PropertyCard({ listing }: { listing: Listing }) {
  return (
    <Link to="/property/$listingId" params={{ listingId: listing.id }} className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card text-left shadow-soft transition-all duration-500 hover:-translate-y-1 hover:shadow-lift focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forest">
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={listing.image}
          alt={`Sample photo for ${listing.title}`}
          loading="lazy"
          width={1200}
          height={912}
          className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3">
          <span className="rounded-full bg-card/95 px-3 py-1 text-[0.7rem] font-bold tracking-wide text-forest uppercase backdrop-blur">
            {CATEGORY_LABELS[listing.category]}
          </span>
          <span className="rounded-full border border-dashed border-on-dark/70 bg-scrim/60 px-3 py-1 text-[0.7rem] font-bold tracking-wide text-on-dark uppercase backdrop-blur">
            Demo listing
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="size-4 text-terracotta" />
          {listing.area}, {listing.city}
        </p>
        <h3 className="mt-2 text-xl leading-snug font-medium text-charcoal">{listing.title}</h3>

        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
          {listing.commercialType && (
            <li className="flex items-center gap-1.5">
              {listing.commercialType === "shop" ? <Store className="size-4 text-gold" /> : listing.commercialType === "warehouse" ? <Warehouse className="size-4 text-gold" /> : <BriefcaseBusiness className="size-4 text-gold" />}
              {listing.commercialType === "shop" ? "Shop" : listing.commercialType === "office" ? "Office" : listing.commercialType === "warehouse" ? "Warehouse" : "Other commercial"}
            </li>
          )}
          {listing.bedrooms != null && (
            <li className="flex items-center gap-1.5">
              <BedDouble className="size-4 text-gold" /> {listing.bedrooms} bed
            </li>
          )}
          {listing.bathrooms != null && (
            <li className="flex items-center gap-1.5">
              <Bath className="size-4 text-gold" /> {listing.bathrooms} bath
            </li>
          )}
          {listing.size && (
            <li className="flex items-center gap-1.5">
              <Ruler className="size-4 text-gold" /> {listing.size}
            </li>
          )}
        </ul>

        <div className="flex-1" />
        <div className="mt-5 flex items-end justify-between border-t border-border pt-4">
          <p className="font-display text-2xl font-medium text-forest">
            {formatNaira(listing.price)}
            {listing.pricePeriod && (
              <span className="font-sans text-sm font-medium text-muted-foreground"> / year</span>
            )}
          </p>
          <span className="text-xs text-muted-foreground">Sample price</span>
        </div>
        <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-forest">View property details <span aria-hidden="true">→</span></span>
      </div>
    </Link>
  );
}
