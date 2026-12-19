import { boutiqueHomeCategories } from "@/config/boutique-home-categories";
import { getServerI18n } from "@/i18n/server";
import { getMergedCategories } from "@/lib/catalog/catalog-store";
import { BoutiqueCategoryCard } from "@/components/storefront/boutique-category-card";

export async function BoutiqueCategoryGrid() {
  const { t } = await getServerI18n();
  const categories = await getMergedCategories();
  const enabledSlugs = new Set(categories.map((c) => c.slug));

  const items = boutiqueHomeCategories.filter((item) => enabledSlugs.has(item.slug));

  return (
    <section className="boutique-categories home-section" aria-labelledby="boutique-categories-heading">
      <div className="container-site boutique-categories__layout">
        <h2 id="boutique-categories-heading" className="sr-only">
          {t("boutique.shopByCategory")}
        </h2>
        <ul className="boutique-categories__grid">
          {items.map((item) => (
            <BoutiqueCategoryCard
              key={item.slug}
              slug={item.slug}
              image={item.image}
              label={t(`boutique.categories.${item.slug}`)}
            />
          ))}
        </ul>
      </div>
    </section>
  );
}