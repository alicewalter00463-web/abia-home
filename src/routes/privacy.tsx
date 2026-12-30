import { createFileRoute } from "@tanstack/react-router";

import { AuthShell } from "@/components/site/AuthShell";
import { CONTACT } from "@/components/site/nav-links";

export const Route = createFileRoute("/privacy")({
  head: () => ({ meta: [{ title: "Privacy notice | AbiaHome" }] }),
  component: Privacy,
});

function Privacy() {
  return (
    <AuthShell title="Privacy notice">
      <p className="text-sm text-muted-foreground">Last updated 29 December 2026</p>
      <h2 className="font-display text-xl font-semibold">What we collect</h2>
      <p>Your name, email address and password when you create an account (the password is stored in protected, hashed form). If you list a property: its details, photos, address and WhatsApp number. If you request a viewing: your name, phone number and preferred time, which are shared with whoever listed the property. If you report a property: the reason and any details you type.</p>
      <h2 className="font-display text-xl font-semibold">Why we use it</h2>
      <p>To run your account, review and show property listings, check reports and keep the marketplace safe.</p>
      <h2 className="font-display text-xl font-semibold">What others can see</h2>
      <p>Approved listings, their photos and the WhatsApp number are public. The full address is visible only to the person who listed it and AbiaHome administrators. Do not put private information in the description or photos.</p>
      <h2 className="font-display text-xl font-semibold">Services we use</h2>
      <p>Supabase stores account and listing data, GitHub hosts the website, Gmail sends account emails and Google Fonts supplies the typefaces. These services may process data outside Nigeria. Your browser keeps your sign-in session on your device.</p>
      <h2 className="font-display text-xl font-semibold">How long we keep it</h2>
      <p>We keep account and listing records while your account is open or as needed to handle reports and disputes.</p>
      <h2 className="font-display text-xl font-semibold">Your choices</h2>
      <p>You can ask to see, correct or delete your information, or object to how it is used, by emailing us. You may also complain to the Nigeria Data Protection Commission.</p>
      <p>
        Contact: <a className="underline" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
      </p>
    </AuthShell>
  );
}
