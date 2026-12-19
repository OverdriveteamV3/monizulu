"use client";

import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { ChevronDown, ImagePlus, Plus, Search, Star } from "lucide-react";
import type { Category, Product } from "@/types/catalog";
import {
  addCatalogCategory,
  addCatalogProduct,
  patchCatalogProduct,
  setFeaturedSlugs,
  uploadProductImage,
} from "@/app/admin/catalog-actions";
import { FEATURED_HOME_LIMIT } from "@/lib/catalog/constants";
import { useI18n } from "@/components/i18n/locale-provider";
import { formatMoney } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { countProductsForCategory } from "@/lib/catalog/dietary";
import { productMatchesSearchQuery } from "@/lib/catalog/product-search";
import { cn } from "@/lib/utils";
import { AdminMoneyField } from "@/components/admin/admin-money-field";

type Tab = "menu" | "categories" | "favorites";

const MENU_PAGE_SIZE = 15;
const FAVORITES_PICK_PAGE_SIZE = 8;

function useIsLgUp() {
  const [isLgUp, setIsLgUp] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const sync = () => setIsLgUp(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  return isLgUp;
}

export function MenuDashboard({
  products,
  categories,
  featuredSlugs,
  defaultTab = "menu",
}: {
  products: Product[];
  categories: Category[];
  featuredSlugs: string[];
  defaultTab?: Tab;
}) {
  const { t } = useI18n();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const addProductRef = useRef<HTMLDetailsElement>(null);
  const addCategoryRef = useRef<HTMLDivElement>(null);
  const [addProductOpen, setAddProductOpen] = useState(false);
  const [tab, setTab] = useState<Tab>(defaultTab);
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const [draftFeatured, setDraftFeatured] = useState(featuredSlugs);
  const [savingFeatured, setSavingFeatured] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [menuPage, setMenuPage] = useState(1);
  const [favoritesPickPage, setFavoritesPickPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim();

    return products.filter((product) => {
      const category = categories.find((item) => item.slug === product.categorySlug);
      const matchesCategory =
        q.length > 0 || categoryFilter === "all" || product.categorySlug === categoryFilter;

      if (!matchesCategory) return false;
      return productMatchesSearchQuery(product, query, category);
    });
  }, [products, categories, query, categoryFilter]);

  const menuPageCount = Math.max(1, Math.ceil(filtered.length / MENU_PAGE_SIZE));

  const paginatedMenu = useMemo(() => {
    const start = (menuPage - 1) * MENU_PAGE_SIZE;
    return filtered.slice(start, start + MENU_PAGE_SIZE);
  }, [filtered, menuPage]);

  useEffect(() => {
    const add = searchParams.get("add");
    if (!add) return;

    if (add === "item") {
      setTab("menu");
      setAddProductOpen(true);
      window.setTimeout(() => {
        addProductRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 80);
    } else if (add === "category") {
      setTab("categories");
      window.setTimeout(() => {
        addCategoryRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 80);
    }

    router.replace(pathname, { scroll: false });
  }, [searchParams, pathname, router]);

  useEffect(() => {
    setMenuPage(1);
  }, [query, categoryFilter]);

  useEffect(() => {
    if (menuPage > menuPageCount) setMenuPage(menuPageCount);
  }, [menuPage, menuPageCount]);

  const favoriteProducts = draftFeatured
    .map((slug) => products.find((product) => product.slug === slug))
    .filter((product): product is Product => Boolean(product));

  const favoritesPickPageCount = Math.max(1, Math.ceil(products.length / FAVORITES_PICK_PAGE_SIZE));

  const paginatedPickProducts = useMemo(() => {
    const start = (favoritesPickPage - 1) * FAVORITES_PICK_PAGE_SIZE;
    return products.slice(start, start + FAVORITES_PICK_PAGE_SIZE);
  }, [products, favoritesPickPage]);

  useEffect(() => {
    if (favoritesPickPage > favoritesPickPageCount) setFavoritesPickPage(favoritesPickPageCount);
  }, [favoritesPickPage, favoritesPickPageCount]);

  async function saveProduct(product: Product, form: FormData) {
    setMessage("");
    try {
      await patchCatalogProduct({
        productId: product.id,
        name: String(form.get("name") ?? product.name),
        shortDescription: String(form.get("shortDescription") ?? ""),
        description: String(form.get("description") ?? ""),
        basePriceCents: Math.round(Number(form.get("price")) * 100),
        isAvailable: form.get("available") === "on",
        categorySlug: String(form.get("categorySlug") ?? product.categorySlug),
      });
      const file = form.get("imageFile");
      if (file instanceof File && file.size > 0) {
        const fd = new FormData();
        fd.set("file", file);
        await uploadProductImage(product.id, fd);
      }
      setMessage(t("admin.menuDashboard.saved"));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : t("admin.menuDashboard.saveFailed"));
    }
  }

  async function saveFavorites() {
    setSavingFeatured(true);
    setMessage("");
    try {
      await setFeaturedSlugs(draftFeatured);
      setMessage(t("admin.menuDashboard.favoritesSaved"));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : t("admin.menuDashboard.favoritesFailed"));
    } finally {
      setSavingFeatured(false);
    }
  }

  function toggleFavorite(slug: string) {
    setDraftFeatured((current) => {
      if (current.includes(slug)) return current.filter((item) => item !== slug);
      if (current.length >= FEATURED_HOME_LIMIT) return current;
      return [...current, slug];
    });
  }

  function openCategoryInMenu(category: Category) {
    setCategoryFilter(category.slug);
    setQuery("");
    setExpandedId(null);
    setTab("menu");
    setMessage(
      t("admin.menuDashboard.managingCategory", {
        name: category.name,
        count: products.filter((p) => p.categorySlug === category.slug).length,
      }),
    );
  }

  return (
    <div className="space-y-5 md:space-y-6">
      <div className="menu-dashboard-tabs">
        {(
          [
            ["menu", t("admin.menuDashboard.tabs.menu")],
            ["categories", t("admin.menuDashboard.tabs.categories")],
            ["favorites", t("admin.menuDashboard.tabs.favorites")],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={cn(
              "menu-dashboard-tabs__btn",
              tab === id ? "menu-dashboard-tabs__btn--active" : "menu-dashboard-tabs__btn--idle",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "menu" && (
        <>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="menu-search-shell flex w-full max-w-md flex-1 items-center gap-2 rounded-full border border-[#E2DCD3] bg-white px-4 focus-within:border-[#C9B9A8]">
              <Search size={15} className="shrink-0 text-[#7B7269]" />
              <input
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setMenuPage(1);
                }}
                placeholder={t("admin.menuDashboard.searchPlaceholder")}
                className="admin-search-input min-h-11 flex-1 bg-transparent text-sm sm:min-h-9 sm:text-xs"
              />
            </div>
            <select
              value={categoryFilter}
              onChange={(event) => {
                setCategoryFilter(event.target.value);
                setMenuPage(1);
              }}
              className="min-h-11 w-full rounded-full border border-[#E2DCD3] bg-white px-4 text-sm text-[#625B55] sm:min-h-9 sm:w-auto sm:text-xs"
            >
              <option value="all">All categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.slug}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          {query.trim().length > 0 && categoryFilter !== "all" && (
            <p className="text-xs text-[#7B7269]">
              Searching all categories while a category filter is set ({categories.find((c) => c.slug === categoryFilter)?.name}).
            </p>
          )}

          <div className="overflow-hidden rounded-xl border border-[#E2DCD3] bg-white lg:overflow-x-auto">
            <MenuTableHeader />
            <ul className="divide-y divide-[#EDE8E0] lg:min-w-[720px]">
              {paginatedMenu.map((product) => (
                <MenuProductRow
                  key={product.id}
                  product={product}
                  categories={categories}
                  featured={draftFeatured.includes(product.slug)}
                  expanded={expandedId === product.id}
                  onToggle={() => setExpandedId((current) => (current === product.id ? null : product.id))}
                  onSave={saveProduct}
                />
              ))}
            </ul>
            {!filtered.length && (
              <p className="p-8 text-center text-sm text-[#7B7269]">No items match your search.</p>
            )}
            {filtered.length > 0 && (
              <MenuTablePagination
                page={menuPage}
                pageCount={menuPageCount}
                total={filtered.length}
                pageSize={MENU_PAGE_SIZE}
                onPageChange={setMenuPage}
              />
            )}
          </div>

          <AddProductPanel
            categories={categories}
            onMessage={setMessage}
            open={addProductOpen}
            onOpenChange={setAddProductOpen}
            panelRef={addProductRef}
          />
        </>
      )}

      {tab === "categories" && (
        <div className="grid gap-5 lg:grid-cols-[1fr_.9fr] lg:gap-6">
          <CategoryList categories={categories} products={products} onSelectCategory={openCategoryInMenu} />
          <div ref={addCategoryRef}>
            <AddCategoryPanel onMessage={setMessage} />
          </div>
        </div>
      )}

      {tab === "favorites" && (
        <div className="mx-auto flex w-full max-w-md flex-col gap-4 sm:max-w-lg lg:mx-0 lg:max-w-none lg:grid lg:grid-cols-[1fr_.9fr] lg:gap-6">
          <section className="order-2 rounded-2xl border border-[#E2DCD3] bg-white p-4 lg:order-none lg:rounded-xl lg:p-5">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="font-serif text-xl text-[#3E2723] sm:text-2xl">Homepage carousel</h2>
                <p className="mt-1 text-xs text-[#7B7269] sm:text-sm">
                  Up to {FEATURED_HOME_LIMIT} items · 4 per slide · order matches below
                </p>
              </div>
              <span className="rounded-full bg-[#F4F2EE] px-3 py-1 text-[11px] font-semibold text-[#625B55]">
                {draftFeatured.length}/{FEATURED_HOME_LIMIT}
              </span>
            </div>
            {!draftFeatured.length ? (
              <p className="mt-4 rounded-xl border border-dashed border-[#E2DCD3] bg-[#FAF9F6] px-4 py-6 text-center text-sm text-[#7B7269]">
                Pick items below to fill the carousel.
              </p>
            ) : (
              <ol className="mt-4 space-y-1.5">
                {draftFeatured.map((slug, index) => {
                  const product = products.find((item) => item.slug === slug);
                  if (!product) return null;
                  return (
                    <li
                      key={slug}
                      className="flex items-center gap-2 rounded-xl border border-[#E2DCD3] bg-[#FAF9F6] px-2 py-1.5 sm:gap-2.5 sm:px-2.5"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FFBF00] text-[10px] font-bold text-[#3E2723]">
                        {index + 1}
                      </span>
                      <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg sm:h-10 sm:w-10">
                        <Image src={product.imageUrl} alt="" fill sizes="40px" className="object-cover" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium leading-tight">{product.name}</p>
                        <p className="truncate text-[10px] text-[#7B7269]">{product.shortDescription}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(slug)}
                        className="shrink-0 rounded-lg px-2 py-1 text-[10px] font-semibold text-[#8E4535] hover:bg-[#EDE8E0]"
                      >
                        Remove
                      </button>
                    </li>
                  );
                })}
              </ol>
            )}
            <div className="mt-4 lg:inline-block">
              <Button
                type="button"
                variant="accent"
                className="w-full max-lg:min-h-11 max-lg:px-4 max-lg:text-xs lg:w-auto"
                disabled={savingFeatured}
                onClick={() => void saveFavorites()}
              >
                {savingFeatured ? t("common.saving") : t("admin.menuDashboard.publishFavorites")}
              </Button>
            </div>
          </section>

          <section className="order-1 flex flex-col overflow-hidden rounded-2xl border border-[#E2DCD3] bg-white lg:order-none lg:rounded-xl">
            <div className="border-b border-[#E2DCD3] p-4 lg:p-5">
              <h2 className="font-serif text-xl">Pick menu items</h2>
              <p className="mt-1 text-xs text-[#7B7269]">
                {draftFeatured.length}/{FEATURED_HOME_LIMIT} selected
              </p>
            </div>
            <ul className="divide-y divide-[#EDE8E0]">
              {paginatedPickProducts.map((product) => {
                const selected = draftFeatured.includes(product.slug);
                const disabled = !selected && draftFeatured.length >= FEATURED_HOME_LIMIT;
                return (
                  <li key={product.id}>
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => toggleFavorite(product.slug)}
                      className={cn(
                        "flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm transition lg:gap-2.5 lg:px-5",
                        selected ? "bg-[#FFFBEB]" : "hover:bg-[#FAF9F6]",
                        disabled && "opacity-40",
                      )}
                    >
                      <Star
                        size={15}
                        className={cn("shrink-0", selected ? "fill-[#FFBF00] text-[#FFBF00]" : "text-[#C9B89F]")}
                      />
                      <span className="min-w-0 flex-1 truncate font-medium">{product.name}</span>
                      <span className="shrink-0 text-xs tabular-nums text-[#7B7269]">
                        {formatMoney(product.basePriceCents)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            {products.length > 0 && (
              <MenuTablePagination
                page={favoritesPickPage}
                pageCount={favoritesPickPageCount}
                total={products.length}
                pageSize={FAVORITES_PICK_PAGE_SIZE}
                onPageChange={setFavoritesPickPage}
                compactBelowLg
              />
            )}
          </section>

          <div className="order-3 lg:col-span-2 lg:order-none">
            <div className="rounded-2xl border border-[#E2DCD3] bg-white p-4 lg:rounded-xl lg:p-5">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-[#7B7269]">Preview</h3>
              {!favoriteProducts.length ? (
                <p className="mt-3 text-sm text-[#7B7269]">Selections will appear here.</p>
              ) : (
                <>
                  <div className="mt-3 flex snap-x snap-mandatory gap-2.5 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] lg:grid lg:snap-none lg:grid-cols-4 lg:gap-3 lg:overflow-visible lg:pb-0 [&::-webkit-scrollbar]:hidden">
                    {favoriteProducts.map((product) => (
                      <div
                        key={product.id}
                        className="w-[7.25rem] shrink-0 snap-start overflow-hidden rounded-xl border border-[#E2DCD3] bg-[#FAF9F6] shadow-sm lg:w-auto"
                      >
                        <div className="relative aspect-square">
                          <Image
                            src={product.imageUrl}
                            alt=""
                            fill
                            sizes="(max-width:1023px) 116px, 20vw"
                            className="object-cover"
                          />
                        </div>
                        <div className="p-2">
                          <p className="line-clamp-1 font-serif text-[11px] font-semibold lg:text-sm">{product.name}</p>
                          <p className="mt-0.5 line-clamp-2 text-[9px] leading-snug text-[#7B7269] lg:text-[10px]">
                            {product.shortDescription}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="mt-2 text-center text-[10px] text-[#9A8F84] lg:hidden">Swipe to preview carousel items</p>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {message && (
        <p role="status" className="text-sm text-[#5C7352]">
          {message}
        </p>
      )}
    </div>
  );
}

const menuRowGrid =
  "grid min-w-[720px] grid-cols-[48px_minmax(10rem,1.35fr)_minmax(9rem,1fr)_5.5rem_2.75rem_minmax(8.5rem,auto)] items-center gap-x-3 gap-y-2";

const fieldClass =
  "h-9 w-full min-w-0 rounded-md border border-[#E2DCD3] bg-[#FAFAF8] px-2.5 text-xs text-[#292722] outline-none focus:border-[#C9A227] focus:ring-1 focus:ring-[#FFBF00]/30";

function MenuTablePagination({
  page,
  pageCount,
  total,
  pageSize,
  onPageChange,
  compactBelowLg,
}: {
  page: number;
  pageCount: number;
  total: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  compactBelowLg?: boolean;
}) {
  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);

  return (
    <div
      className={cn(
        "flex flex-col gap-2 border-t border-[#E2DCD3] bg-[#FAF9F6] px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-4 sm:py-3",
        compactBelowLg && "lg:gap-3 lg:px-4 lg:py-3",
      )}
    >
      <p className={cn("text-[11px] text-[#7B7269] lg:text-xs", compactBelowLg && "text-center sm:text-left")}>
        {start}–{end} of {total}
        <span className="hidden sm:inline"> · {pageSize} per page</span>
      </p>
      <div className="flex items-center justify-center gap-2 sm:justify-end">
        <Button
          type="button"
          variant="outline"
          size="small"
          className="h-8 min-h-8 px-3 text-[11px]"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </Button>
        <span className="min-w-[4.5rem] text-center text-xs font-medium text-[#625B55]">
          {page} / {pageCount}
        </span>
        <Button
          type="button"
          variant="outline"
          size="small"
          className="h-8 min-h-8 px-3 text-[11px]"
          disabled={page >= pageCount}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}

function MenuTableHeader() {
  return (
    <div className="hidden border-b border-[#E2DCD3] bg-[#FAF9F6] px-4 py-2.5 lg:block">
      <div className={cn(menuRowGrid, "text-[10px] font-semibold uppercase tracking-wide text-[#7B7269]")}>
        <span />
        <span>Item</span>
        <span>Category</span>
        <span>Price</span>
        <span className="text-center">Live</span>
        <span className="text-right">Actions</span>
      </div>
    </div>
  );
}

function MenuProductRow({
  product,
  categories,
  featured,
  expanded,
  onToggle,
  onSave,
}: {
  product: Product;
  categories: Category[];
  featured: boolean;
  expanded: boolean;
  onToggle: () => void;
  onSave: (product: Product, form: FormData) => Promise<void>;
}) {
  const isLgUp = useIsLgUp();
  const categoryName =
    categories.find((category) => category.slug === product.categorySlug)?.name ?? product.categorySlug;

  return (
    <li className={cn(expanded && "bg-[#FFFCF6]")}>
      <form
        action={async (formData) => {
          await onSave(product, formData);
        }}
      >
        <div className="lg:hidden">
          <button
            type="button"
            onClick={onToggle}
            className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left transition hover:bg-[#FAF9F6]"
            aria-expanded={expanded}
          >
            <ProductThumb url={product.imageUrl} name={product.name} size="compact" featured={featured} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold leading-tight text-[#3E2723]">{product.name}</p>
              <p className="mt-0.5 truncate text-[11px] text-[#7B7269]">
                {categoryName} · {formatMoney(product.basePriceCents)}
                {!product.isAvailable ? " · Hidden" : ""}
              </p>
            </div>
            <ChevronDown
              size={16}
              className={cn("shrink-0 text-[#7B7269] transition", expanded && "rotate-180")}
            />
          </button>

          {expanded && (
            <div className="space-y-2 border-t border-[#EDE8E0] bg-[#FFFCF6] px-3 pb-3 pt-2">
              <input
                name="name"
                defaultValue={product.name}
                disabled={isLgUp}
                className={cn(fieldClass, "min-h-9 text-sm")}
                aria-label="Item name"
              />

              <div className="grid grid-cols-[1fr_auto_auto] items-center gap-2">
                <select
                  name="categorySlug"
                  defaultValue={product.categorySlug}
                  disabled={isLgUp}
                  className={cn(fieldClass, "min-h-9 bg-white text-xs")}
                  aria-label="Category"
                >
                  {categories.map((category) => (
                    <option key={category.id} value={category.slug}>
                      {category.name}
                    </option>
                  ))}
                </select>
                <AdminMoneyField
                  name="price"
                  defaultValue={product.basePriceCents / 100}
                  ariaLabel="Price"
                  className="w-[5.25rem]"
                  inputClassName="min-h-9 text-xs"
                  disabled={isLgUp}
                />
                <label
                  title="Upload photo"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-[#E2DCD3] bg-white text-[#625B55]"
                >
                  <ImagePlus size={14} />
                  <span className="sr-only">Upload photo</span>
                  <input
                    name="imageFile"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={isLgUp}
                    className="sr-only"
                  />
                </label>
              </div>

              <TogglePill
                name="available"
                defaultChecked={product.isAvailable}
                label="Live"
                disabled={isLgUp}
                compact
              />

              <div className="grid gap-2 border-t border-[#EDE8E0] pt-2">
                <input
                  name="shortDescription"
                  defaultValue={product.shortDescription}
                  placeholder="Short line"
                  className={cn(fieldClass, "min-h-9 text-xs")}
                  aria-label="Short description"
                />
                <textarea
                  name="description"
                  rows={2}
                  defaultValue={product.description}
                  placeholder="Full description"
                  className={cn(fieldClass, "resize-none py-1.5 text-xs")}
                  aria-label="Full description"
                />
              </div>

              <Button type="submit" variant="accent" size="small" className="h-9 min-h-9 w-full text-xs">
                Save changes
              </Button>
            </div>
          )}
        </div>

        <div className="hidden px-4 py-2.5 lg:block">
          <div className={menuRowGrid}>
            <ProductThumb url={product.imageUrl} name={product.name} featured={featured} />
            <input
              name="name"
              defaultValue={product.name}
              disabled={!isLgUp}
              className={fieldClass}
              aria-label="Item name"
            />
            <select
              name="categorySlug"
              defaultValue={product.categorySlug}
              disabled={!isLgUp}
              className={fieldClass}
              aria-label="Category"
            >
              {categories.map((category) => (
                <option key={category.id} value={category.slug}>
                  {category.name}
                </option>
              ))}
            </select>
            <AdminMoneyField
              name="price"
              defaultValue={product.basePriceCents / 100}
              ariaLabel="Price"
              disabled={!isLgUp}
            />
            <label className="flex h-9 items-center justify-center">
              <input
                name="available"
                type="checkbox"
                defaultChecked={product.isAvailable}
                disabled={!isLgUp}
                className="h-4 w-4 accent-[#3E2723]"
                aria-label="Available on menu"
              />
            </label>
            <div className="flex items-center justify-end gap-1.5">
              <label
                title="Upload photo"
                className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[#E2DCD3] text-[#625B55] hover:bg-[#FAF9F6]"
              >
                <ImagePlus size={14} />
                <input
                  name="imageFile"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={!isLgUp}
                  className="sr-only"
                />
              </label>
              <Button type="submit" size="small" variant="accent" className="h-9 min-h-9 shrink-0 px-3 text-[11px]">
                Save
              </Button>
              <button
                type="button"
                onClick={onToggle}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#E2DCD3] text-[#625B55] hover:bg-[#FAF9F6]"
                aria-expanded={expanded}
                aria-label={expanded ? "Hide details" : "Edit descriptions"}
              >
                <ChevronDown size={14} className={cn("transition", expanded && "rotate-180")} />
              </button>
            </div>
          </div>
        </div>

        {expanded && (
          <div className="hidden gap-3 border-t border-[#EDE8E0] bg-[#FAF9F6]/80 px-3 py-3 sm:grid-cols-2 lg:grid">
            <label className="block text-[10px] font-semibold uppercase tracking-wide text-[#7B7269]">
              Short line
              <input
                name="shortDescription"
                defaultValue={product.shortDescription}
                className={cn(fieldClass, "mt-1 min-h-11 text-sm lg:min-h-9 lg:text-xs")}
              />
            </label>
            <label className="block text-[10px] font-semibold uppercase tracking-wide text-[#7B7269] sm:col-span-2">
              Full description
              <textarea
                name="description"
                rows={3}
                defaultValue={product.description}
                className={cn(fieldClass, "mt-1 resize-y py-2 text-sm lg:text-xs")}
              />
            </label>
          </div>
        )}
      </form>
    </li>
  );
}

function TogglePill({
  name,
  defaultChecked,
  label,
  accent = "default",
  disabled,
  compact,
}: {
  name: string;
  defaultChecked: boolean;
  label: string;
  accent?: "default" | "veg";
  disabled?: boolean;
  compact?: boolean;
}) {
  return (
    <label
      className={cn(
        "flex items-center justify-between gap-2 rounded-lg border border-[#E2DCD3] bg-white text-xs font-medium text-[#3E2723]",
        compact ? "min-h-9 px-2.5" : "min-h-11 gap-3 rounded-xl px-3",
        disabled ? "opacity-50" : "cursor-pointer",
      )}
    >
      <span>{label}</span>
      <input
        name={name}
        type="checkbox"
        defaultChecked={defaultChecked}
        disabled={disabled}
        className={cn("h-5 w-5 shrink-0", accent === "veg" ? "accent-[#5C7352]" : "accent-[#3E2723]")}
      />
    </label>
  );
}

function ProductThumb({
  url,
  name,
  size = "desktop",
  featured = false,
}: {
  url: string;
  name: string;
  size?: "desktop" | "compact";
  featured?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative shrink-0 justify-self-center overflow-hidden rounded-md bg-[#F4F2EE]",
        size === "compact" ? "h-10 w-10" : "h-9 w-9",
      )}
    >
      <Image src={url} alt="" fill sizes={size === "compact" ? "40px" : "44px"} className="object-cover" />
      {featured && (
        <span
          title="On homepage favorites"
          className="absolute left-0 top-0 z-10 flex h-3.5 w-3.5 items-center justify-center rounded-br-sm bg-[#FFBF00] text-[8px] font-bold leading-none text-[#3E2723] shadow-sm"
        >
          ★
        </span>
      )}
      <span className="sr-only">{name}</span>
    </div>
  );
}

function CategoryList({
  categories,
  products,
  onSelectCategory,
}: {
  categories: Category[];
  products: Product[];
  onSelectCategory: (category: Category) => void;
}) {
  return (
    <div className="border border-[#E2DCD3] bg-white p-4 sm:p-6">
      <h2 className="font-serif text-2xl">Categories</h2>
      <p className="mt-2 text-xs text-[#7B7269]">Click a category to manage its menu items.</p>
      <ul className="mt-5 divide-y divide-[#EDE8E0]">
        {categories.map((category) => {
          const count = countProductsForCategory(products, category.slug);
          return (
            <li key={category.id}>
              <button
                type="button"
                onClick={() => onSelectCategory(category)}
                className="flex w-full items-center gap-4 rounded-xl py-3.5 text-left transition hover:bg-[#FAF9F6] focus-visible:bg-[#FAF9F6] active:bg-[#F4F2EE]"
              >
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#F4F2EE]">
                  <Image src={category.image} alt="" fill sizes="56px" className="object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-[#3E2723]">{category.name}</p>
                  <p className="truncate text-xs text-[#7B7269]">{category.description}</p>
                </div>
                <span className="shrink-0 text-xs font-medium text-[#7B7269]">
                  {count} {count === 1 ? "item" : "items"} →
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function AddProductPanel({
  categories,
  onMessage,
  open,
  onOpenChange,
  panelRef,
}: {
  categories: Category[];
  onMessage: (message: string) => void;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  panelRef?: RefObject<HTMLDetailsElement | null>;
}) {
  const { t } = useI18n();

  return (
    <details
      ref={panelRef}
      open={open}
      onToggle={(event) => onOpenChange?.(event.currentTarget.open)}
      className="group rounded-xl border border-[#E2DCD3] bg-white px-4 py-3 sm:px-5"
    >
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-sm font-semibold text-[#3E2723] marker:content-none">
        <Plus size={16} /> {t("admin.menuDashboard.addNewProduct")}
      </summary>
      <form
        action={async (formData) => {
          try {
            await addCatalogProduct(formData);
            onMessage(t("admin.menuDashboard.itemAdded"));
          } catch (error) {
            onMessage(error instanceof Error ? error.message : t("admin.menuDashboard.itemAddFailed"));
          }
        }}
        className="mt-4 grid gap-3 sm:grid-cols-2"
      >
        <label className="text-[10px] font-semibold uppercase tracking-wide text-[#7B7269] sm:col-span-2">
          Name
          <input name="name" required className={cn(fieldClass, "mt-1")} />
        </label>
        <label className="text-[10px] font-semibold uppercase tracking-wide text-[#7B7269]">
          Category
          <select name="categorySlug" required className={cn(fieldClass, "mt-1 bg-white")}>
            {categories.map((category) => (
              <option key={category.id} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-[10px] font-semibold uppercase tracking-wide text-[#7B7269]">
          Price
          <AdminMoneyField name="price" required className="mt-1" />
        </label>
        <label className="text-[10px] font-semibold uppercase tracking-wide text-[#7B7269] sm:col-span-2">
          Description
          <textarea name="description" rows={2} required className={cn(fieldClass, "mt-1 resize-y py-2")} />
        </label>
        <AdminImageUploadField name="imageFile" required />
        <Button type="submit" variant="accent" size="small" className="sm:col-span-2 sm:w-fit">
          {t("admin.menuDashboard.addProductSubmit")}
        </Button>
      </form>
    </details>
  );
}

function AdminImageUploadField({
  name,
  required = false,
  labelKey = "photoLabel",
  className,
}: {
  name: string;
  required?: boolean;
  labelKey?: "photoLabel" | "categoryPhotoLabel";
  className?: string;
}) {
  const { t } = useI18n();
  const [fileName, setFileName] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleFile(file: File | null) {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (!file) {
      setFileName("");
      setPreviewUrl(null);
      return;
    }
    setFileName(file.name);
    setPreviewUrl(URL.createObjectURL(file));
  }

  return (
    <div className={cn("sm:col-span-2", className)}>
      <p className="text-[10px] font-semibold uppercase tracking-wide text-[#7B7269]">
        {t(`admin.menuDashboard.${labelKey}`)}
      </p>
      <label
        className={cn(
          "mt-2 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-8 transition",
          previewUrl
            ? "border-[#C9A227]/60 bg-[#FFFBF3]"
            : "border-[#E2DCD3] bg-[#FAF9F6] hover:border-[#C9A227]/50 hover:bg-[#FFFBF3]/60",
        )}
      >
        <input
          name={name}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          required={required}
          className="sr-only"
          onChange={(event) => handleFile(event.target.files?.[0] ?? null)}
        />
        {previewUrl ? (
          <div className="flex w-full max-w-sm flex-col items-center gap-3">
            <div className="relative h-36 w-full overflow-hidden rounded-lg border border-[#E9E0D4] bg-white shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={previewUrl} alt="" className="h-full w-full object-cover" />
            </div>
            <p className="text-center text-xs font-medium text-[#3E2723]">{fileName}</p>
            <span className="text-[11px] text-[#8E4535]">{t("admin.menuDashboard.photoCta")}</span>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#3E2723]/10 text-[#3E2723]">
              <ImagePlus size={28} strokeWidth={1.75} />
            </span>
            <p className="text-sm font-semibold text-[#3E2723]">{t("admin.menuDashboard.photoCta")}</p>
            <p className="max-w-xs text-[11px] leading-relaxed text-[#7B7269]">{t("admin.menuDashboard.photoDrop")}</p>
            <p className="text-[10px] text-[#9A8F84]">{t("admin.menuDashboard.photoHint")}</p>
          </div>
        )}
      </label>
    </div>
  );
}

function AddCategoryPanel({ onMessage }: { onMessage: (message: string) => void }) {
  return (
    <div className="border border-[#E2DCD3] bg-white p-4 sm:p-6">
      <h2 className="font-serif text-xl">Add category</h2>
      <form
        action={async (formData) => {
          try {
            await addCatalogCategory(formData);
            onMessage("Category added.");
          } catch (error) {
            onMessage(error instanceof Error ? error.message : "Could not add category.");
          }
        }}
        className="mt-4 grid gap-4"
      >
        <label className="text-xs font-semibold uppercase tracking-wide text-[#7B7269]">
          Name
          <input name="name" required className="mt-1 min-h-10 w-full rounded-lg border px-3 text-sm" />
        </label>
        <label className="text-xs font-semibold uppercase tracking-wide text-[#7B7269]">
          Description
          <textarea name="description" rows={2} required className="mt-1 w-full rounded-lg border p-3 text-sm" />
        </label>
        <label className="text-xs font-semibold uppercase tracking-wide text-[#7B7269]">
          Image path (optional)
          <input
            name="image"
            placeholder="/demo/categories/coffee.jpg"
            className="mt-1 min-h-10 w-full rounded-lg border px-3 text-sm"
          />
        </label>
        <AdminImageUploadField name="imageFile" labelKey="categoryPhotoLabel" className="col-span-full" />
        <Button type="submit" variant="accent" className="w-fit">
          Add category
        </Button>
      </form>
    </div>
  );
}