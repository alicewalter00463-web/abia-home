import type { Listing } from "@/lib/listings";
import duplex from "@/assets/property-duplex.jpg";
import apartment from "@/assets/property-apartment.jpg";
import commercial from "@/assets/property-commercial.jpg";
import land from "@/assets/property-land.jpg";
import bungalow from "@/assets/property-bungalow.jpg";
import hero from "@/assets/hero-residence.jpg";

/**
 * DEMONSTRATION CONTENT ONLY.
 * These are illustrative sample listings with generated photography.
 * They are not real properties and have not been verified.
 */
export const DEMO_LISTINGS: Listing[] = [
  {
    id: "demo-1",
    title: "Four-bedroom duplex with terrace",
    category: "sale",
    city: "Umuahia",
    area: "Ehimiri Housing Estate",
    price: 85_000_000,
    bedrooms: 4,
    bathrooms: 5,
    image: duplex,
    isDemo: true,
  },
  {
    id: "demo-2",
    title: "Furnished two-bedroom apartment",
    category: "rent",
    city: "Umuahia",
    area: "World Bank Estate",
    price: 1_800_000,
    pricePeriod: "year",
    bedrooms: 2,
    bathrooms: 2,
    image: apartment,
    isDemo: true,
  },
  {
    id: "demo-3",
    title: "Ground-floor retail units",
    category: "commercial",
    city: "Aba",
    area: "Faulks Road",
    price: 3_500_000,
    pricePeriod: "year",
    commercialSpaceType: "shop",
    shopRooms: 4,
    size: "4 shop units",
    image: commercial,
    isDemo: true,
  },
  {
    id: "demo-4",
    title: "Dry residential plot, fenced corners",
    category: "land",
    city: "Umuahia",
    area: "Ubakala",
    price: 9_500_000,
    size: "648 sqm",
    image: land,
    isDemo: true,
  },
  {
    id: "demo-5",
    title: "Three-bedroom bungalow with veranda",
    category: "rent",
    city: "Aba",
    area: "Ogbor Hill",
    price: 2_200_000,
    pricePeriod: "year",
    bedrooms: 3,
    bathrooms: 3,
    image: bungalow,
    isDemo: true,
  },
  {
    id: "demo-6",
    title: "Contemporary five-bedroom family home",
    category: "sale",
    city: "Aba",
    area: "GRA",
    price: 160_000_000,
    bedrooms: 5,
    bathrooms: 6,
    image: hero,
    isDemo: true,
  },
];
