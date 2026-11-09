import { Reveal } from "@/components/site/Reveal";

const STEPS = [
  {
    word: "Find",
    title: "Search with clarity",
    body: "Browse homes, shops and land across Umuahia and Aba with clear photos, honest pricing and the details that matter.",
  },
  {
    word: "Verify",
    title: "Know what's been checked",
    body: "Each listing will state plainly what has and hasn't been confirmed — so you can decide with confidence before you pay anything.",
  },
  {
    word: "Move in",
    title: "Connect and settle",
    body: "Arrange inspections, ask questions and agree terms directly, with guidance on what to look for along the way.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="container-page py-20 sm:py-28">
      <Reveal className="max-w-2xl">
        <p className="eyebrow text-terracotta">How it works</p>
        <h2 className="mt-4 text-4xl leading-tight font-medium text-charcoal sm:text-5xl">
          Three steps from searching to settled.
        </h2>
      </Reveal>

      <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
        {STEPS.map((step, i) => (
          <Reveal key={step.word} delay={i * 110}>
            <li className="relative border-t border-charcoal/15 pt-8">
              <span className="absolute -top-px left-0 h-px w-16 bg-terracotta" aria-hidden="true" />
              <div className="flex items-baseline gap-4">
                <span className="font-display text-6xl leading-none font-light text-gold">
                  0{i + 1}
                </span>
                <span className="font-display text-3xl text-forest italic">{step.word}.</span>
              </div>
              <h3 className="mt-6 font-sans text-lg font-bold text-charcoal">{step.title}</h3>
              <p className="mt-2 leading-relaxed text-muted-foreground">{step.body}</p>
            </li>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
