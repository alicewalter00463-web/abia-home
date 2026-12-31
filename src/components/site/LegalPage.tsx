import { AuthShell } from "@/components/site/AuthShell";
import { CONTACT } from "@/components/site/nav-links";

export function LegalPage({ title, sections }: { title: string; sections: readonly (readonly [string, string])[] }) {
  return (
    <AuthShell title={title}>
      <p className="text-sm text-muted-foreground">Last updated 31 December 2026. AbiaHome is in testing.</p>
      {sections.map(([heading, text]) => (
        <section key={heading} className="space-y-1">
          <h2 className="font-display text-xl font-semibold">{heading}</h2>
          <p>{text}</p>
        </section>
      ))}
      <p>
        Contact: <a className="underline" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
      </p>
    </AuthShell>
  );
}
