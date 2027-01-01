import { createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "@/components/site/LegalPage";

const SECTIONS = [
  ["Who we are", "AbiaHome is operated by Platinium Cohort 1, Umuahia, Abia State, Nigeria. By using it you agree to these terms. You must be at least 18."],
  ["What AbiaHome does", "It lets people publish, search and ask to view property. We are not the landlord or seller and are not a party to any rent or sale agreement."],
  ["What approval means", "Approval means an administrator reviewed the listing before it appeared. It does not confirm ownership, condition, availability or anyone's identity. Where a listing says 'Identity checked', an administrator saw the lister's ID in person on that date. This is not proof of ownership or authority."],
  ["Stay safe", "Inspect a property and confirm who has authority over it before you pay. AbiaHome does not collect rent or property payments."],
  ["If you list property", "You must have authority to advertise it, give true details and photos you may use, disclose all fees, and mark it rented, sold or unavailable promptly. Listings expire after 90 days."],
  ["Not allowed", "False or duplicate listings, impersonation, hidden charges, discrimination, harassment, misuse of other people's details and attempts to break the site."],
  ["Our actions", "We may reject or remove listings and suspend accounts that break these terms, and keep a record of the reason. You can email us to ask for a review."],
  ["Complaints", "Use Report this property. Signed-in users can follow progress under My account. In an emergency or suspected crime, contact the police."],
  ["Testing and responsibility", "The site is still being tested and may change, fail or be unavailable. We do our best but cannot guarantee any listing or user. Nothing here removes rights the law gives you."],
  ["Law and changes", "Nigerian law applies. We will post changes here with a new date."],
] as const;

export const Route = createFileRoute("/terms")({
  head: () => ({ meta: [{ title: "Terms of Use | AbiaHome" }] }),
  component: Terms,
});

function Terms() {
  return <LegalPage title="Terms of Use" sections={SECTIONS} />;
}
