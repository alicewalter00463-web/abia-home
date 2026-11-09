import { Eye, FileSearch, Flag, MapPinned, type LucideIcon } from "lucide-react";

import familyImage from "@/assets/move-in-family.jpg";
import { Reveal } from "@/components/site/Reveal";

const COMMITMENTS: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: FileSearch,
    title: "Clear verification standards",
    body: "When verification launches, every mark will explain exactly what was checked — such as documents, landlord identity or an in-person inspection.",
  },
  {
    icon: Eye,
    title: "Honest labelling, always",
    body: "Unverified and sample listings are clearly marked. We will never show a badge that hasn't been earned.",
  },
  {
    icon: MapPinned,
    title: "Built for Abia State",
    body: "Focused on Umuahia first, then Aba — with local neighbourhood knowledge, not a one-size-fits-all template.",
  },
  {
    icon: Flag,
    title: "Easy to raise a concern",
    body: "Every listing will include a simple way to flag something that doesn't look right.",
  },
];

export function TrustSection() {
  return (
    <section id="trust" className="relative overflow-hidden bg-forest-gradient text-on-dark">
      <div className="absolute inset-0 bg-weave" aria-hidden="true" />
      <div className="container-page relative grid items-center gap-14 py-20 sm:py-28 lg:grid-cols-[1fr_1.1fr]">
        <Reveal className="relative order-2 lg:order-1">
          <div className="relative mx-auto max-w-md">
            <img
              src={familyImage}
              alt="A family receiving the keys to their new home"
              loading="lazy"
              width={1200}
              height={1408}
              className="aspect-[4/5] w-full rounded-[2rem] object-cover shadow-float"
            />
            <div className="absolute -right-3 -bottom-6 max-w-[15rem] rounded-2xl bg-card p-5 text-charcoal shadow-lift sm:-right-8">
              <p className="font-display text-xl leading-snug italic">
                “Find. Verify. Move in.”
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                Our promise, in that order — every time.
              </p>
            </div>
          </div>
        </Reveal>

        <div className="order-1 lg:order-2">
          <Reveal>
            <p className="eyebrow text-gold">Why trust AbiaHome</p>
            <h2 className="mt-4 text-4xl leading-tight font-medium sm:text-5xl">
              Trust is earned, so we show our working.
            </h2>
            <p className="mt-5 max-w-lg leading-relaxed text-on-dark-muted">
              Property searches in Nigeria can come with uncertainty. AbiaHome is being built around
              transparency — these are the commitments we're designing the platform on.
            </p>
          </Reveal>

          <ul className="mt-10 grid gap-6 sm:grid-cols-2">
            {COMMITMENTS.map(({ icon: Icon, title, body }, i) => (
              <Reveal key={title} delay={i * 90}>
                <li className="h-full rounded-2xl border border-on-dark/10 bg-on-dark/5 p-5 backdrop-blur-sm">
                  <Icon className="size-6 text-gold" />
                  <h3 className="mt-4 font-sans text-base font-bold">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-on-dark-muted">{body}</p>
                </li>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
