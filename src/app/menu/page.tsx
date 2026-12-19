import type { Metadata } from "next";
import { Suspense } from "react";
import { MenuExplorer } from "@/components/menu/menu-explorer";
import { MenuPageHero } from "@/components/menu/menu-page-hero";
import { catalogService } from "@/services/catalog/catalog-service";
import { requireFeature } from "@/lib/permissions/features";
import { demoBusiness } from "@/config/business";
import { getServerI18n } from "@/i18n/server";
import { localizeBusiness } from "@/i18n/localize-business";
import { localizeCategories, localizeProducts } from "@/i18n/localize-catalog";

export const metadata: Metadata = {
  title: "Shop",
  description: demoBusiness.seo.description,
};
export const dynamic = "force-dynamic";

export default async function MenuPage({ searchParams }: PageProps<"/menu">) {
  requireFeature(demoBusiness, "menuEnabled");
  const { q } = await searchParams;
  const { locale, t } = await getServerI18n();
  const [productsRaw, categoriesRaw] = await Promise.all([
    catalogService.listProducts(),
    catalogService.listCategories(),
  ]);
  const products = localizeProducts(productsRaw, locale);
  const categories = localizeCategories(categoriesRaw, locale);
  const business = localizeBusiness(demoBusiness, locale);
  return (
    <>
      <MenuPageHero
        title={t("pages.menu.title")}
        description={business.description}
        business={demoBusiness}
      />
      <Suspense fallback={null}>
        <MenuExplorer products={products} categories={categories} initialQuery={typeof q === "string" ? q : ""} />
      </Suspense>
    </>
  );
}
