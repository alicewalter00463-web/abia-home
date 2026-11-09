import { ArrowRight, Building, Search } from "lucide-react";

import { CONTACT } from "@/components/site/nav-links";
import { Reveal } from "@/components/site/Reveal";
import { Button } from "@/components/ui/button";

export function CallToAction() {
  return (
    <section id="landlords" className="container-page py-20 sm:py-28">
      <div className="grid gap-5 md:grid-cols-2">
        <Reveal>
          <div className="flex h-full flex-col rounded-[2rem] border border-border bg-card p-7 shadow-soft sm:p-10">
            <span className="grid size-14 place-items-center rounded-2xl bg-secondary text-forest">
              <Search className="size-6" />
            </span>
            <p className="eyebrow mt-8 text-terracotta">For property seekers</p>
            <h2 className="mt-3 text-3xl leading-tight font-medium text-charcoal sm:text-4xl">
              Your next home in Abia starts here.
            </h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              Explore rentals, homes for sale and land — with every detail laid out plainly.
            </p>
            <div className="mt-auto pt-8">
              <Button asChild variant="forest" size="xl">
                <a href="#top">
                  Start searching <ArrowRight />
                </a>
              </Button>
            </div>
          </div>
        </Reveal>

        <Reveal delay={100}>
          <div className="relative flex h-full flex-col overflow-hidden rounded-[2rem] bg-terracotta p-7 text-on-dark shadow-lift sm:p-10">
            <div className="absolute inset-0 bg-weave opacity-70" aria-hidden="true" />
            <div className="relative flex h-full flex-col">
              <span className="grid size-14 place-items-center rounded-2xl bg-on-dark/15">
                <Building className="size-6" />
              </span>
              <p className="eyebrow mt-8 text-on-dark">For landlords & owners</p>
              <h2 className="mt-3 text-3xl leading-tight font-medium sm:text-4xl">
                List with AbiaHome and reach serious tenants and buyers.
              </h2>
              <p className="mt-4 leading-relaxed text-on-dark/85">
                Landlord listings are opening soon. Get in touch to be among the first in Umuahia.
              </p>
              <div className="mt-auto pt-8">
                <Button asChild variant="gold" size="xl">
                  <a href={`mailto:${CONTACT.email}?subject=Listing%20my%20property%20on%20AbiaHome`}>
                    Register interest <ArrowRight />
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
