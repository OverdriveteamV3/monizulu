"use client";

import { useRouter } from "next/navigation";

export function BoutiqueCategoryCard({
  slug,
  image,
  label,
}: {
  slug: string;
  image: string;
  label: string;
}) {
  const router = useRouter();

  return (
    <li className="boutique-categories__item">
      <button
        type="button"
        className="boutique-categories__card"
        onClick={() => router.push(`/menu/${slug}`)}
        aria-label={label}
      >
        <span className="boutique-categories__frame">
          {/* Native img so the tab wraps the full asset with no optimizer clipping */}
          <img src={image} alt="" className="boutique-categories__photo" loading="lazy" decoding="async" />
        </span>
        <span className="boutique-categories__label">{label}</span>
      </button>
    </li>
  );
}