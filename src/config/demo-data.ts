import type { Category, ModifierGroup, Product } from "@/types/catalog";
import { demoBusiness } from "@/config/business";
import { slugify } from "@/lib/utils";

const categoryDefinitions = [
  ["shapewear", "Shapewear", "Colombian sculpting shapewear and bodysuits.", "/images/boutique/cat-shapewear-hd.jpg"],
  ["apparel", "Apparel", "Tops, sets, and everyday Colombian fashion.", "/images/boutique/cat-apparel-hd.jpg"],
  ["denim", "Denim", "Push-up and sculpting denim.", "/images/boutique/cat-apparel-hd.jpg"],
  ["dresses", "Dresses", "Dresses for every occasion.", "/images/boutique/cat-apparel-hd.jpg"],
  ["beauty", "Beauty", "Skincare, body care, and Colombian beauty essentials.", "/images/boutique/cat-beauty-hd.jpg"],
  ["accessories", "Accessories", "Bags, jewelry, and finishing touches.", "/images/boutique/cat-accessories-hd.jpg"],
] as const;

export const categories: Category[] = categoryDefinitions.map(([slug, name, description, image], index) => ({
  id: `00000000-0000-4000-8000-1000000000${String(index + 1).padStart(2, "0")}`,
  businessId: demoBusiness.id,
  name,
  slug,
  description,
  image,
  sortOrder: index,
}));

type ProductSeed = {
  name: string;
  categorySlug: (typeof categoryDefinitions)[number][0];
  priceCents: number;
  image: string;
  featured?: boolean;
  shortDescription: string;
};

const productSeeds: ProductSeed[] = [
  {
    name: "Sculpting Bodysuit",
    categorySlug: "shapewear",
    priceCents: 5499,
    image: "/images/boutique/product-sculpting-bodysuit.jpg",
    featured: true,
    shortDescription: "Waist-sculpting seamless bodysuit.",
  },
  {
    name: "Push-Up Denim Jeans",
    categorySlug: "denim",
    priceCents: 6999,
    image: "/images/boutique/product-push-up-denim.jpg",
    featured: true,
    shortDescription: "Colombian push-up denim with stretch comfort.",
  },
  {
    name: "Corset Style Top",
    categorySlug: "apparel",
    priceCents: 4499,
    image: "/images/boutique/product-corset-top.jpg",
    featured: true,
    shortDescription: "Structured corset-inspired top.",
  },
  {
    name: "Floral Maxi Dress",
    categorySlug: "dresses",
    priceCents: 7999,
    image: "/images/boutique/product-floral-maxi-dress.jpg",
    featured: true,
    shortDescription: "Flowing maxi with soft floral print.",
  },
  {
    name: "Body Contour Cream",
    categorySlug: "beauty",
    priceCents: 2999,
    image: "/images/boutique/cat-beauty-hd.jpg",
    shortDescription: "Firming body cream from Colombian formulas.",
  },
  {
    name: "Quilted Chain Bag",
    categorySlug: "accessories",
    priceCents: 5999,
    image: "/images/boutique/cat-accessories-hd.jpg",
    shortDescription: "Quilted shoulder bag with gold chain.",
  },
];

export type DemoEvent = {
  id: string;
  name: string;
  description: string;
  date: string;
  time: string;
  location: string;
  image: string;
};

export const events: DemoEvent[] = [];

const apparelSizeGroup: ModifierGroup = {
  id: "size",
  name: "Size",
  required: true,
  minimum: 1,
  maximum: 1,
  options: [
    { id: "xs", name: "XS", priceCents: 0 },
    { id: "s", name: "S", priceCents: 0 },
    { id: "m", name: "M", priceCents: 0 },
    { id: "l", name: "L", priceCents: 0 },
    { id: "xl", name: "XL", priceCents: 0 },
  ],
};

const apparelColorGroup: ModifierGroup = {
  id: "color",
  name: "Color",
  required: true,
  minimum: 1,
  maximum: 1,
  options: [
    { id: "black", name: "Black", priceCents: 0 },
    { id: "nude", name: "Nude", priceCents: 0 },
    { id: "beige", name: "Beige", priceCents: 0 },
    { id: "white", name: "White", priceCents: 0 },
  ],
};

function modifierGroupsForCategory(categorySlug: ProductSeed["categorySlug"]): ModifierGroup[] {
  if (categorySlug === "beauty") {
    return [
      {
        id: "size",
        name: "Size",
        required: true,
        minimum: 1,
        maximum: 1,
        options: [
          { id: "100ml", name: "100 ml", priceCents: 0 },
          { id: "200ml", name: "200 ml", priceCents: 500 },
        ],
      },
      {
        id: "color",
        name: "Color",
        required: true,
        minimum: 1,
        maximum: 1,
        options: [
          { id: "original", name: "Original", priceCents: 0 },
          { id: "rose", name: "Rose", priceCents: 0 },
        ],
      },
    ];
  }
  if (categorySlug === "accessories") {
    return [
      {
        id: "size",
        name: "Size",
        required: true,
        minimum: 1,
        maximum: 1,
        options: [{ id: "one-size", name: "One Size", priceCents: 0 }],
      },
      {
        id: "color",
        name: "Color",
        required: true,
        minimum: 1,
        maximum: 1,
        options: [
          { id: "black", name: "Black", priceCents: 0 },
          { id: "beige", name: "Beige", priceCents: 0 },
          { id: "taupe", name: "Taupe", priceCents: 0 },
        ],
      },
    ];
  }
  return [apparelSizeGroup, apparelColorGroup];
}

export const products: Product[] = productSeeds.map((seed, index) => {
  const category = categories.find((c) => c.slug === seed.categorySlug)!;
  return {
    id: `00000000-0000-4000-8000-3${String(index).padStart(11, "0")}`,
    businessId: demoBusiness.id,
    categoryId: category.id,
    categorySlug: category.slug,
    name: seed.name,
    slug: slugify(seed.name),
    description: `${seed.shortDescription} Demo listing—update inventory and pricing in admin.`,
    shortDescription: seed.shortDescription,
    basePriceCents: seed.priceCents,
    imageUrl: seed.image,
    gallery: [],
    ingredients: [],
    allergens: [],
    dietaryTags: [],
    isFeatured: Boolean(seed.featured),
    isSeasonal: false,
    isAvailable: true,
    trackInventory: true,
    inventoryQuantity: 24,
    sortOrder: index,
    modifierGroups: modifierGroupsForCategory(seed.categorySlug),
    demo: true,
  };
});