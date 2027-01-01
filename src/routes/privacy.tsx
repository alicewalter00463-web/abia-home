import { createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "@/components/site/LegalPage";

const SECTIONS = [
  ["Who we are", "AbiaHome is operated by Platinium Cohort 1, Umuahia, Abia State, Nigeria."],
  ["What we collect", "Account: name, email address and password (stored hashed). Listings: details, price, fees, full address, photos and WhatsApp number. Agent and landlord applications (phone number, business name, experience, areas, office address and any ID document you upload, which only administrators can see and which is deleted after review). Identity checks (only that an administrator saw your ID and when; no copy or number is kept), access requests, viewing requests (name, phone number, preferred time and reply), complaints, saved properties, and records of listing changes, removals, suspensions and administrator decisions. Our providers may log your IP address, browser type and time of access. Please do not send bank details, or identity documents anywhere other than the ID upload. We process uploaded photos to remove hidden location data."],
  ["Why we use it", "To run your account, publish listings, arrange viewings and send related emails (to perform our agreement with you). To review listings, handle complaints, prevent fraud and keep history and security records (our legitimate interest in a safe marketplace, and legal duties)."],
  ["Who can see it", "The public sees approved listings, photos, prices, fees, area and WhatsApp number. Whoever listed a property sees your viewing request. Administrators see accounts, listings including the full address, access requests, complaints and history. We share information with authorities where the law requires. We do not sell it."],
  ["Services we use", "Supabase (database, photos and sign-in), GitHub (website hosting) and Google (Gmail emails and website fonts). WhatsApp applies its own terms when you use it. These providers may process information outside Nigeria."],
  ["On your device", "Your browser stores your sign-in session and light or dark mode choice. We do not use advertising trackers."],
  ["How long we keep it", "We keep account and listing information while your account is open. Rented, sold, expired and removed listings stay in our history. We keep complaint, decision and security records as long as needed for disputes, fraud prevention or legal duties. You may ask us to delete your account, and we will say if anything must be kept and why."],
  ["Your rights", "Under the Nigeria Data Protection Act 2023 you may ask to see, copy, correct, delete or move your information, restrict or object to its use, or withdraw consent where we rely on it. Email us to do this. You may also complain to the Nigeria Data Protection Commission."],
  ["Security and age", "Access controls limit what each role can see, but no online service is completely secure. AbiaHome is for people aged 18 and over."],
  ["Changes", "We will post updates here with a new date and tell you about important changes."],
] as const;

export const Route = createFileRoute("/privacy")({
  head: () => ({ meta: [{ title: "Privacy notice | AbiaHome" }] }),
  component: Privacy,
});

function Privacy() {
  return <LegalPage title="Privacy notice" sections={SECTIONS} />;
}
