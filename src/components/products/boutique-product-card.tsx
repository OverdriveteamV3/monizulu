import Image from "next/image";
import Link from "next/link";
import { Heart } from "lucide-react";
import type { Product } from "@/types/catalog";
import { formatMoney } from "@/lib/utils";

export type BoutiqueProductCardLabels = {
  wishlist: string;
  soldOut: string;
  view: string;
};

export function BoutiqueProductCard({
  product,
  priority = false,
  labels,
}: {
  product: Product;
  priority?: boolean;
  labels: BoutiqueProductCardLabels;
}) {
  return (
    <article className="boutique-product-card group">
      <div className="boutique-product-card__media">
        <Link href={`/product/${product.slug}`} className="boutique-product-card__media-link">
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            priority={priority}
            quality={90}
            sizes="(max-width: 640px) 45vw, 23vw"
            className="object-cover transition duration-500 group-hover:scale-[1.02]"
          />
        </Link>
        <span className="boutique-product-card__wishlist" aria-hidden>
          <Heart size={16} strokeWidth={1.5} />
        </span>
        {!product.isAvailable && (
          <span className="boutique-product-card__badge">{labels.soldOut}</span>
        )}
      </div>
      <div className="boutique-product-card__body">
        <Link href={`/product/${product.slug}`} className="boutique-product-card__name">
          {product.name}
        </Link>
        <div className="boutique-product-card__meta">
          <span className="boutique-product-card__price">{formatMoney(product.basePriceCents)}</span>
          <Link href={`/product/${product.slug}`} className="boutique-product-card__view">
            {labels.view}
          </Link>
        </div>
      </div>
    </article>
  );
}