import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { catalogService } from "@/services/catalog/catalog-service";
import { getServerI18n } from "@/i18n/server";
import { localizeCategories, localizeProduct, localizeProducts } from "@/i18n/localize-catalog";
import { ProductCustomizer } from "@/components/products/product-customizer";
import { ProductCard } from "@/components/products/product-card";
import { requireFeature } from "@/lib/permissions/features"; import { demoBusiness } from "@/config/business";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await catalogService.getProduct(slug);
  return product ? { title: product.name, description: product.shortDescription } : {};
}
export default async function ProductPage({ params }: PageProps<"/product/[slug]">) {
  requireFeature(demoBusiness, "menuEnabled");
  const { locale, t } = await getServerI18n();
  const { slug } = await params;
  const productRaw = await catalogService.getProduct(slug);
  if (!productRaw) notFound();
  const product = localizeProduct(productRaw, locale);
  const categories = localizeCategories(await catalogService.listCategories(), locale);
  const related = localizeProducts(
    (await catalogService.listProducts()).filter(
      (item) => item.categorySlug === product.categorySlug && item.id !== product.id,
    ).slice(0, 4),
    locale,
  );
  const categoryName = categories.find((item) => item.slug === product.categorySlug)?.name;

  return (
    <>
      <div className="container-site py-5 text-[11px] text-muted-foreground">
        <Link href="/menu">{t("nav.menu")}</Link> <ChevronRight className="inline" size={11} />{" "}
        <Link href={`/menu/${product.categorySlug}`}>{categoryName}</Link>
      </div>
      <div className="container-site grid gap-10 pb-16 lg:grid-cols-[1.15fr_1fr] lg:gap-20 lg:pb-24">
        <div className="relative aspect-[4/5] max-h-[760px] w-full bg-secondary">
          <Image src={product.imageUrl} alt={product.name} fill priority sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
        </div>
        <div className="lg:pt-2">
          <ProductCustomizer product={product} />
        </div>
      </div>
      {related.length > 0 && (
        <section className="border-t bg-surface section-space">
          <div className="container-site">
            <h2 className="display-title mb-9 text-4xl">{t("home.favorites")}</h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
