import "server-only";

import fs from "fs/promises";
import path from "path";
import { categories as baseCategories, products as baseProducts } from "@/config/demo-data";
import { demoBusiness } from "@/config/business";
import { VEGETARIAN_CATEGORY_SLUG, vegetarianTagsFromFlag } from "@/lib/catalog/dietary";
import { slugify } from "@/lib/utils";
import type { Category, Product } from "@/types/catalog";

const FILE = path.join(process.cwd(), "data", "catalog-overrides.json");

export type ProductPatch = {
  name?: string;
  description?: string;
  shortDescription?: string;
  basePriceCents?: number;
  imageUrl?: string;
  isAvailable?: boolean;
  categorySlug?: string;
  dietaryTags?: string[];
};

export type CatalogOverrides = {
  featuredSlugs: string[];
  productPatches: Record<string, ProductPatch>;
  categoryPatches: Record<string, Partial<Category>>;
  addedCategories: Category[];
  addedProducts: Product[];
};

import { FEATURED_HOME_LIMIT } from "@/lib/catalog/constants";

const DEFAULT_FEATURED = [
  "sculpting-bodysuit",
  "push-up-denim-jeans",
  "corset-style-top",
  "floral-maxi-dress",
];

function defaultOverrides(): CatalogOverrides {
  return {
    featuredSlugs: [...DEFAULT_FEATURED],
    productPatches: {},
    categoryPatches: {},
    addedCategories: [],
    addedProducts: [],
  };
}

export async function readCatalogOverrides(): Promise<CatalogOverrides> {
  try {
    const raw = await fs.readFile(FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<CatalogOverrides>;
    return {
      ...defaultOverrides(),
      ...parsed,
      featuredSlugs: parsed.featuredSlugs?.length ? parsed.featuredSlugs : [...DEFAULT_FEATURED],
      productPatches: parsed.productPatches ?? {},
      categoryPatches: parsed.categoryPatches ?? {},
      addedCategories: parsed.addedCategories ?? [],
      addedProducts: parsed.addedProducts ?? [],
    };
  } catch {
    return defaultOverrides();
  }
}

export async function writeCatalogOverrides(data: CatalogOverrides) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(data, null, 2), "utf8");
}

export async function getMergedCategories(): Promise<Category[]> {
  const overrides = await readCatalogOverrides();
  const patched = baseCategories.map((category) => ({
    ...category,
    ...(overrides.categoryPatches[category.id] ?? {}),
  }));
  const merged = [...patched, ...overrides.addedCategories];
  return merged.sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getMergedProducts(): Promise<Product[]> {
  const overrides = await readCatalogOverrides();
  const categories = await getMergedCategories();
  const categoryBySlug = Object.fromEntries(categories.map((category) => [category.slug, category]));

  const mergedBase = baseProducts.map((product) => {
    const patch = overrides.productPatches[product.id];
    let next: Product = patch ? { ...product, ...patch } : { ...product };
    if (patch?.shortDescription && !patch.description) {
      next.description = patch.shortDescription;
    }
    if (patch?.categorySlug) {
      const category = categoryBySlug[patch.categorySlug];
      if (category) {
        next = { ...next, categoryId: category.id, categorySlug: category.slug };
      }
    }
    if (patch?.dietaryTags !== undefined) {
      next = { ...next, dietaryTags: [...patch.dietaryTags] };
    }
    next.isFeatured = overrides.featuredSlugs.includes(next.slug);
    return next;
  });

  const added = overrides.addedProducts.map((product) => ({
    ...product,
    isFeatured: overrides.featuredSlugs.includes(product.slug),
  }));

  return [...mergedBase, ...added].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getFeaturedSlugs(): Promise<string[]> {
  const overrides = await readCatalogOverrides();
  return overrides.featuredSlugs.slice(0, FEATURED_HOME_LIMIT);
}

export function buildProductId(indexSeed: number) {
  return `00000000-0000-4000-8000-3${String(indexSeed).padStart(11, "0")}`;
}

export function buildCategoryId(indexSeed: number) {
  return `00000000-0000-4000-8000-4${String(indexSeed).padStart(11, "0")}`;
}

export async function createCategoryInput(input: {
  name: string;
  description: string;
  image: string;
}): Promise<Category> {
  const overrides = await readCatalogOverrides();
  const categories = await getMergedCategories();
  const slug = slugify(input.name);
  if (categories.some((category) => category.slug === slug)) {
    throw new Error("A category with this name already exists.");
  }
  const category: Category = {
    id: buildCategoryId(categories.length + overrides.addedCategories.length + 1),
    businessId: demoBusiness.id,
    name: input.name,
    slug,
    description: input.description,
    image: input.image,
    sortOrder: categories.length,
  };
  overrides.addedCategories.push(category);
  await writeCatalogOverrides(overrides);
  return category;
}

export async function createProductInput(input: {
  name: string;
  categorySlug: string;
  basePriceCents: number;
  description: string;
  imageUrl: string;
  isVegetarian?: boolean;
}): Promise<Product> {
  const overrides = await readCatalogOverrides();
  const categories = await getMergedCategories();
  const category = categories.find((item) => item.slug === input.categorySlug);
  if (!category) throw new Error("Choose a valid category.");

  const slug = slugify(input.name);
  const all = await getMergedProducts();
  if (all.some((product) => product.slug === slug)) {
    throw new Error("A product with this name already exists.");
  }

  const product: Product = {
    id: buildProductId(all.length + 1),
    businessId: demoBusiness.id,
    categoryId: category.id,
    categorySlug: category.slug,
    name: input.name,
    slug,
    description: input.description,
    shortDescription: input.description,
    basePriceCents: input.basePriceCents,
    imageUrl: input.imageUrl,
    gallery: [],
    ingredients: [],
    allergens: [],
    dietaryTags: vegetarianTagsFromFlag(
      Boolean(input.isVegetarian) || input.categorySlug === VEGETARIAN_CATEGORY_SLUG,
    ),
    isFeatured: overrides.featuredSlugs.includes(slug),
    isSeasonal: false,
    isAvailable: true,
    trackInventory: false,
    inventoryQuantity: null,
    sortOrder: all.length,
    modifierGroups: [],
    demo: true,
  };

  overrides.addedProducts.push(product);
  await writeCatalogOverrides(overrides);
  return product;
}