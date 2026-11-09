import { ArrowRight, Building2, Home, KeyRound, LandPlot, type LucideIcon } from "lucide-react";

import { Reveal } from "@/components/site/Reveal";
import { CATEGORY_LABELS, type ListingCategory } from "@/lib/listings";

const CATEGORIES: { value: ListingCategory; icon: LucideIcon; blurb: string; tone: string }[] = [
  { value: "rent", icon: KeyRound, blurb: "Flats, bungalows and duplexes on yearly lease.", tone: "bg-forest text-on-dark" },
  { value: "commercial", icon: Building2, blurb: "Shops, offices and warehouse space.", tone: "bg-terracotta text-on-dark" },
  { value: "sale", icon: Home, blurb: "Family homes ready to own.", tone: "bg-gold text-charcoal" },
  { value: "land", icon: LandPlot, blurb: "Residential and commercial plots.", tone: "bg-charcoal text-on-dark" },
];

export function Categories({ onSelect }: { onSelect: (category: ListingCategory) => void }) {
  return (
    <section id="categories" className="container-page py-20 sm:py-28">
      <Reveal className="max-w-2xl">
        <p className="eyebrow text-terracotta">Explore</p>
        <h2 className="mt-4 text-4xl leading-tight font-medium text-charcoal sm:text-5xl">
          What are you looking for?
        </h2>
      </Reveal>

      <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {CATEGORIES.map(({ value, icon: Icon, blurb, tone }, i) => (
          <Reveal key={value} delay={i * 80}>
            <button
              type="button"
              onClick={() => onSelect(value)}
              className="group flex h-full w-full flex-col rounded-3xl border border-border bg-card p-4 text-left shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift sm:p-6"
            >
              <span className={`grid size-12 place-items-center rounded-2xl ${tone} sm:size-14`}>
                <Icon className="size-6" />
              </span>
              <span className="mt-6 font-display text-lg leading-snug text-charcoal sm:text-2xl">
                {CATEGORY_LABELS[value]}
              </span>
              <span className="mt-2 hidden text-sm leading-relaxed text-muted-foreground sm:block">
                {blurb}
              </span>
              <span className="mt-auto flex items-center gap-1.5 pt-5 text-sm font-semibold text-forest">
                Browse
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </span>
            </button>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
