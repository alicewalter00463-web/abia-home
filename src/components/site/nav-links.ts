/** In-page sections of the homepage. Becomes real routes when those pages are built. */
export const NAV_LINKS = [
  { href: "#categories", label: "Explore" },
  { href: "#featured", label: "Properties" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#trust", label: "Trust" },
  { href: "#landlords", label: "Landlords" },
] as const;

/** Placeholder contact details — replace with the real ones before launch. */
export const CONTACT = {
  email: "abiahome.org@gmail.com",
  location: "Umuahia, Abia State, Nigeria",
} as const;
