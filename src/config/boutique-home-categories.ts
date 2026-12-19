export const boutiqueHomeCategories = [
  {
    slug: "shapewear",
    name: "Shapewear",
    image: "/images/boutique/cat-shapewear-hd.jpg",
  },
  {
    slug: "apparel",
    name: "Apparel",
    image: "/images/boutique/cat-apparel-hd.jpg",
  },
  {
    slug: "beauty",
    name: "Beauty",
    image: "/images/boutique/cat-beauty-hd.jpg",
  },
  {
    slug: "accessories",
    name: "Accessories",
    image: "/images/boutique/cat-accessories-hd.jpg",
  },
] as const;

export const boutiqueShopNav = [
  { href: "/menu", labelKey: "shopAll" },
  { href: "/menu/shapewear", labelKey: "shapewear" },
  { href: "/menu/apparel", labelKey: "apparel" },
  { href: "/menu/denim", labelKey: "denim" },
  { href: "/menu/dresses", labelKey: "dresses" },
  { href: "/menu/beauty", labelKey: "beauty" },
  { href: "/menu/accessories", labelKey: "accessories" },
] as const;