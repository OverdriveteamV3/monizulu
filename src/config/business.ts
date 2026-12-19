import { featuresForPackage } from "@/config/features";
import { defaultTheme } from "@/config/theme";
import type { BusinessConfig } from "@/types/business";

const features = featuresForPackage("HOSPITALITY_PRO");
features.bookingEnabled = false;
features.cateringEnabled = false;
features.eventsEnabled = false;
features.deliveryEnabled = true;
features.pickupEnabled = true;

export const demoBusiness: BusinessConfig = {
  id: "00000000-0000-4000-8000-000000000003",
  slug: "moni-zuluaga-colombian-boutique",
  name: "Moni Zuluaga Colombian Boutique",
  tagline: "Colombian Style, Modern Elegance",
  description:
    "Official distributors of leading Colombian beauty and fashion brands in the USA. Inclusive style so you feel confident and beautiful—100% authentic products at fair prices. Visit us in Jackson Heights or shop online with nationwide shipping.",
  businessType: "boutique",
  logos: {
    primary: "/branding/moni-zuluaga-logo-transparent.png",
    secondary: "/branding/moni-zuluaga-footer-logo.png",
    favicon: "/branding/moni-zuluaga-logo.png",
  },
  colors: defaultTheme,
  typography: { heading: "Cormorant Garamond", body: "DM Sans" },
  hero: {
    eyebrow: "AUTHENTIC COLOMBIAN FASHION",
    title: "Colombian Style,\nModern Elegance.",
    description:
      "Shapewear, apparel, and beauty essentials designed to enhance your unique beauty.",
    image: "/images/boutique/hero-editorial-hd.jpg",
    primaryLabel: "Shop Collection",
    primaryHref: "/menu",
    secondaryLabel: "New Arrivals",
    secondaryHref: "/menu?sort=new",
  },
  gallery: [
    { src: "/images/boutique/cat-shapewear.jpg", alt: "Colombian shapewear collection" },
    { src: "/images/boutique/cat-apparel.jpg", alt: "Apparel and dresses" },
    { src: "/images/boutique/cat-beauty.jpg", alt: "Beauty essentials" },
    { src: "/images/boutique/cat-accessories.jpg", alt: "Handbags and accessories" },
    { src: "/images/boutique/hero-model-v2.jpg", alt: "Editorial fashion look" },
    { src: "/images/boutique/home-reference.jpg", alt: "Boutique storefront style" },
  ],
  contact: {
    email: "monizuluagaboutique@gmail.com",
    phone: "(347) 421-6062",
    address: "8811 37th Ave, Jackson Heights, NY 11372",
    mapsUrl: "https://maps.app.goo.gl/pRDg28zZu9w7qZuX8",
  },
  googleMaps: {
    rating: 0,
    reviewsUrl: "https://maps.app.goo.gl/pRDg28zZu9w7qZuX8",
  },
  hours: [
    { day: "Monday – Saturday", opens: "10:00 AM", closes: "8:00 PM" },
    { day: "Sunday", opens: "11:00 AM", closes: "6:00 PM" },
  ],
  social: {
    instagram: "https://www.instagram.com/monizuluaga_colombianboutique/",
    facebook: "https://www.facebook.com/monikaz134",
    tiktok: "https://www.tiktok.com/@monizuluagaboutique",
  },
  currency: "USD",
  timezone: "America/New_York",
  tax: { rateBasisPoints: 887, inclusive: false },
  seo: {
    title: "Moni Zuluaga Colombian Boutique | Shapewear, Apparel & Beauty",
    description:
      "Authentic Colombian fashion, shapewear, denim, dresses, and beauty in Jackson Heights, NY. Nationwide shipping across the USA.",
    ogImage: "/images/boutique/hero-editorial-hd.jpg",
    index: true,
  },
  footer: { copyright: "Moni Zuluaga Colombian Boutique. All rights reserved.", showOverdrive: true },
  policies: {
    privacy:
      "We collect only information needed to fulfill orders and provide customer support. Payment details are processed securely by Stripe and are never stored on our servers.",
    terms:
      "Product availability, pricing, and shipping times are subject to change. Contact us for help with orders or returns.",
    refunds:
      "Return and exchange policies are shared at purchase and in store. Approved refunds return to the original payment method.",
    accessibility:
      "We are committed to an accessible shopping experience. Contact us if you encounter a barrier on this site.",
  },
  announcement: { enabled: false, text: "" },
  booking: {
    slotMinutes: 30,
    capacity: 1,
    maximumPartySize: 1,
    minimumNoticeMinutes: 120,
    advanceDays: 60,
    automaticApproval: false,
  },
  delivery: { minimumCents: 0, feeCents: 999, postalCodes: [] },
  pickup: { minimumPreparationMinutes: 60, maximumOrdersPerSlot: 12 },
  externalDelivery: [],
  payment: { stripeConfigured: false, tippingEnabled: false },
  features: {
    ...features,
    menuEnabled: true,
    cartEnabled: true,
    checkoutEnabled: true,
    galleryEnabled: true,
    customerAccountsEnabled: true,
    analyticsEnabled: true,
  },
  servicePackage: "HOSPITALITY_PRO",
  demo: true,
};