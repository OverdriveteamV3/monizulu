import { Headphones, Lock, Truck } from "lucide-react";
import { getServerI18n } from "@/i18n/server";

export async function BoutiqueBenefitsStrip() {
  const { t } = await getServerI18n();

  const items = [
    { icon: Truck, title: t("home.benefits.shippingTitle"), subtitle: t("home.benefits.shippingSubtitle") },
    { icon: Lock, title: t("home.benefits.checkoutTitle"), subtitle: t("home.benefits.checkoutSubtitle") },
    { icon: Headphones, title: t("home.benefits.supportTitle"), subtitle: t("home.benefits.supportSubtitle") },
  ];

  return (
    <section className="boutique-benefits" aria-label={t("home.benefits.aria")}>
      <div className="container-site boutique-benefits__inner">
        {items.map((item, index) => (
          <div key={item.title} className="boutique-benefits__item">
            {index > 0 && <span className="boutique-benefits__divider" aria-hidden />}
            <item.icon className="boutique-benefits__icon" strokeWidth={1.35} aria-hidden />
            <div>
              <p className="boutique-benefits__title">{item.title}</p>
              <p className="boutique-benefits__subtitle">{item.subtitle}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}