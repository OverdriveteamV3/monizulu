import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { catalogService } from "@/services/catalog/catalog-service";
import { BoutiqueProductCard } from "@/components/products/boutique-product-card";
import { localizeProducts } from "@/i18n/localize-catalog";
import { getServerI18n } from "@/i18n/server";

export async function BoutiqueNewArrivals() {
  const { locale, t } = await getServerI18n();
  const cardLabels = {
    wishlist: t("product.saveToWishlist"),
    soldOut: t("product.soldOut"),
    view: t("common.viewProduct"),
  };
  const products = localizeProducts(await catalogService.getFeatured(), locale);
  if (!products.length) return null;

  return (
    <section className="boutique-arrivals home-section" aria-labelledby="boutique-arrivals-heading">
      <div className="container-site">
        <header className="boutique-arrivals__head">
          <span className="boutique-arrivals__rule" aria-hidden />
          <h2 id="boutique-arrivals-heading" className="boutique-arrivals__title">
            {t("home.newArrivalsTitle")}
          </h2>
          <span className="boutique-arrivals__rule" aria-hidden />
        </header>
        <ul className="boutique-arrivals__grid">
          {products.slice(0, 4).map((product, index) => (
            <li key={product.id}>
              <BoutiqueProductCard product={product} priority={index < 2} labels={cardLabels} />
            </li>
          ))}
        </ul>
        <div className="boutique-arrivals__actions">
          <Link href="/menu" className="boutique-arrivals__cta">
            {t("home.viewAllProducts")}
            <ArrowRight size={18} strokeWidth={1.75} aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}