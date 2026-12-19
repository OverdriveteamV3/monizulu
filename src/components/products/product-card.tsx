"use client";

import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/types/catalog";
import { formatMoney } from "@/lib/utils";
import { AddToBagButton } from "@/components/products/add-to-bag-button";
import { isVegetarianProduct } from "@/lib/catalog/dietary";
import { useI18n } from "@/components/i18n/locale-provider";
import { cn } from "@/lib/utils";

export function ProductCard({
  product,
  priority = false,
  elevated = false,
}: {
  product: Product;
  priority?: boolean;
  elevated?: boolean;
}) {
  const { t } = useI18n();
  return (
    <article className={cn("group flex h-full min-w-0 flex-col", elevated && "card-elevated p-3")}>
      <div
        className={cn(
          "flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-white shadow-[0_8px_26px_-12px_rgba(73,48,25,0.14)]",
          elevated && "border-0 shadow-none",
        )}
      >
        <Link
          href={`/product/${product.slug}`}
          className="relative block aspect-square overflow-hidden bg-secondary"
        >
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            priority={priority}
            quality={95}
            sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 23vw"
            className="image-zoom object-cover"
          />
          {product.isSeasonal && (
            <span className="absolute left-3 top-3 rounded-full bg-surface px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[.12em]">
              {t("product.seasonal")}
            </span>
          )}
          {isVegetarianProduct(product) && (
            <span className="absolute right-3 top-3 rounded-full border border-[#5C7352]/30 bg-[#FAF9F6]/95 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[.12em] text-[#5C7352]">
              {t("product.vegetarianBadge")}
            </span>
          )}
          {!product.isAvailable && (
            <span className="absolute inset-0 flex items-center justify-center bg-foreground/35 font-serif text-xl text-surface">
              {t("product.soldOut")}
            </span>
          )}
        </Link>
        <div
          className={cn(
            "flex min-h-[9.25rem] flex-1 flex-col bg-white px-3.5 py-3",
            elevated && "min-h-[8.5rem] px-3 pb-2",
          )}
        >
        <Link
          href={`/product/${product.slug}`}
          className="line-clamp-2 min-h-[2.75rem] font-serif text-lg font-semibold leading-snug hover:text-primary"
        >
          {product.name}
        </Link>
        <p className="mt-1 line-clamp-2 min-h-10 text-[12px] leading-5 text-muted-foreground">{product.shortDescription}</p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <span className="text-sm font-semibold text-foreground">{formatMoney(product.basePriceCents)}</span>
          <div className="flex items-center gap-2">
            {product.modifierGroups.length > 0 && product.isAvailable && (
              <Link href={`/product/${product.slug}`} className="text-[11px] font-semibold text-muted-foreground underline-offset-2 hover:underline">
                {t("product.customize")}
              </Link>
            )}
            <AddToBagButton product={product} compact pill />
          </div>
        </div>
        </div>
      </div>
    </article>
  );
}