import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, Bath, BedDouble, MapPin, Ruler, ShieldAlert, Store, Warehouse, BriefcaseBusiness } from "lucide-react";

import { DEMO_LISTINGS } from "@/data/demo-listings";
import { CATEGORY_LABELS, formatNaira } from "@/lib/listings";

export const Route = createFileRoute("/property/$listingId")({
  component: PropertyDetails,
});

function PropertyDetails() {
  const { listingId } = Route.useParams();
  const listing = DEMO_LISTINGS.find((item) => item.id === listingId);

  if (!listing) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background px-5">
        <div className="max-w-md text-center">
          <h1 className="font-display text-3xl text-charcoal">Property not found</h1>
          <p className="mt-3 text-sm text-muted-foreground">This sample listing may have been removed or the link may be incorrect.</p>
          <Link to="/" className="mt-6 inline-flex rounded-full bg-forest px-6 py-3 text-sm font-semibold text-white">Back to AbiaHome</Link>
        </div>
      </main>
    );
  }

  const commercialLabel = listing.commercialType === "shop" ? "Shop" : listing.commercialType === "office" ? "Office" : listing.commercialType === "warehouse" ? "Warehouse" : "Other commercial space";

  return (
    <main className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container-page flex h-16 items-center justify-between">
          <Link to="/" className="font-display text-xl font-semibold tracking-tight text-forest">AbiaHome</Link>
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-forest"><ArrowLeft className="size-4" /> Back to listings</Link>
        </div>
      </header>

      <div className="container-page py-8 sm:py-12">
        <div className="mb-6 flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          <span>{CATEGORY_LABELS[listing.category]}</span><span aria-hidden="true">/</span><span>{listing.city}</span>
          <span className="ml-auto rounded-full border border-dashed border-terracotta px-3 py-1 text-terracotta">Demo listing — not verified</span>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.35fr_0.85fr]">
          <section>
            <div className="overflow-hidden rounded-3xl bg-secondary">
              <img src={listing.image} alt={`Illustrative sample image for ${listing.title}`} className="aspect-[4/3] w-full object-cover sm:aspect-[16/10]" />
            </div>
            <div className="mt-6 rounded-2xl border border-dashed border-gold bg-card p-4 text-sm leading-relaxed text-charcoal">
              <div className="flex items-start gap-3"><ShieldAlert className="mt-0.5 size-5 shrink-0 text-terracotta" /><p><strong>Demonstration property only.</strong> This listing, its price, location details and image are illustrative sample content. It is not an actual property offer and has not been inspected or verified by AbiaHome.</p></div>
            </div>
          </section>

          <aside className="h-fit rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-terracotta">{CATEGORY_LABELS[listing.category]}</p>
            <h1 className="mt-3 font-display text-3xl leading-tight font-medium text-charcoal sm:text-4xl">{listing.title}</h1>
            <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground"><MapPin className="size-4 text-terracotta" />{listing.area}, {listing.city}, Abia State</p>
            <div className="mt-6 border-y border-border py-5">
              <p className="font-display text-3xl font-semibold text-forest">{formatNaira(listing.price)}{listing.pricePeriod && <span className="ml-1 font-sans text-sm font-medium text-muted-foreground">/ year</span>}</p>
              <p className="mt-1 text-xs text-muted-foreground">Illustrative sample price</p>
            </div>

            <h2 className="mt-6 font-semibold text-charcoal">Property features</h2>
            <ul className="mt-4 grid grid-cols-2 gap-3">
              {listing.bedrooms != null && <li className="rounded-xl bg-secondary p-3 text-sm text-charcoal"><BedDouble className="mb-2 size-5 text-gold" />{listing.bedrooms} bedrooms</li>}
              {listing.bathrooms != null && <li className="rounded-xl bg-secondary p-3 text-sm text-charcoal"><Bath className="mb-2 size-5 text-gold" />{listing.bathrooms} bathrooms</li>}
              {listing.size && <li className="rounded-xl bg-secondary p-3 text-sm text-charcoal"><Ruler className="mb-2 size-5 text-gold" />{listing.size}</li>}
              {listing.commercialType && <li className="rounded-xl bg-secondary p-3 text-sm text-charcoal">{listing.commercialType === "shop" ? <Store className="mb-2 size-5 text-gold" /> : listing.commercialType === "warehouse" ? <Warehouse className="mb-2 size-5 text-gold" /> : <BriefcaseBusiness className="mb-2 size-5 text-gold" />}{commercialLabel}</li>}
              <li className="rounded-xl bg-secondary p-3 text-sm text-charcoal"><MapPin className="mb-2 size-5 text-gold" />{listing.city}</li>
            </ul>

            <div className="mt-7 rounded-2xl bg-[#f4efe5] p-4 text-sm leading-relaxed text-charcoal">
              <strong>Contact details not available yet.</strong>
              <p className="mt-1 text-muted-foreground">Verified owner and agent contact will appear here when AbiaHome's account verification and listing systems are connected.</p>
            </div>
            <Link to="/" className="mt-6 inline-flex w-full items-center justify-center rounded-full border border-forest px-5 py-3 text-sm font-semibold text-forest transition hover:bg-forest hover:text-white">Explore other sample listings</Link>
          </aside>
        </div>
      </div>
    </main>
  );
}
