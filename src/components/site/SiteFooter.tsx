import { Mail, MapPin } from "lucide-react";

import { Logo } from "@/components/brand/Logo";
import { CATEGORY_LABELS } from "@/lib/listings";

import { CONTACT, NAV_LINKS } from "./nav-links";

export function SiteFooter() {
  return (
    <footer id="contact" className="relative overflow-hidden bg-charcoal text-on-dark-muted">
      <div className="absolute inset-0 bg-weave opacity-60" aria-hidden="true" />
      <div className="container-page relative py-16 sm:py-20">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div className="max-w-xs">
            <Logo tone="light" showTagline />
            <p className="mt-5 text-sm leading-relaxed">
              A property marketplace for Abia State — built to make finding, checking and moving
              into a home simpler and more honest.
            </p>
          </div>

          <FooterColumn title="Explore">
            {Object.values(CATEGORY_LABELS).map((label) => (
              <li key={label}>
                <a href="#categories" className="hover:text-gold">
                  {label}
                </a>
              </li>
            ))}
          </FooterColumn>

          <FooterColumn title="AbiaHome">
            {NAV_LINKS.slice(1).map((link) => (
              <li key={link.href}>
                <a href={link.href} className="hover:text-gold">
                  {link.label}
                </a>
              </li>
            ))}
          </FooterColumn>

          <FooterColumn title="Contact">
            <li className="flex items-start gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-gold" />
              {CONTACT.location}
            </li>
            <li className="flex items-start gap-3">
              <Mail className="mt-0.5 size-4 shrink-0 text-gold" />
              <a href={`mailto:${CONTACT.email}`} className="hover:text-gold">
                {CONTACT.email}
              </a>
            </li>
          </FooterColumn>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-on-dark/10 pt-6 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} AbiaHome. All rights reserved.</p>
          <p>Always inspect a property before you make any payment.</p>
          <a href={`${import.meta.env.BASE_URL}privacy`} className="underline">Privacy notice</a>
          <a href={`${import.meta.env.BASE_URL}terms`} className="ml-4 underline">Terms of Use</a>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="font-sans text-xs font-bold tracking-[0.22em] text-gold uppercase">{title}</h3>
      <ul className="mt-5 space-y-3 text-sm">{children}</ul>
    </div>
  );
}
