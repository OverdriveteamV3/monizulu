import { demoBusiness } from "@/config/business";
import { localizeBusiness } from "@/i18n/localize-business";
import { getServerI18n } from "@/i18n/server";
import { BoutiqueHomeHero } from "@/components/storefront/boutique-home-hero";
import { BoutiqueCategoryGrid } from "@/components/storefront/boutique-category-grid";
import { BoutiqueBenefitsStrip } from "@/components/storefront/boutique-benefits-strip";
import { BoutiqueNewArrivals } from "@/components/storefront/boutique-new-arrivals";
import { HomeGoogleTestimonials } from "@/components/storefront/home-google-testimonials";

export default async function Home() {
  const { locale } = await getServerI18n();
  const business = localizeBusiness(demoBusiness, locale);

  return (
    <>
      <BoutiqueHomeHero business={business} />
      <BoutiqueCategoryGrid />
      <BoutiqueBenefitsStrip />
      <BoutiqueNewArrivals />
      <HomeGoogleTestimonials />
    </>
  );
}