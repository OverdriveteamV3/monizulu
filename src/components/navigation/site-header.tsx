"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Search, ShoppingBag, UserRound } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { LanguageToggle } from "@/components/i18n/language-toggle";
import { useI18n } from "@/components/i18n/locale-provider";
import { useCart } from "@/stores/cart-store";
import { boutiqueShopNav } from "@/config/boutique-home-categories";
import type { BusinessConfig } from "@/types/business";
import { cn } from "@/lib/utils";
import { BoutiqueHeaderFlorals } from "@/components/storefront/boutique-header-florals";
export function SiteHeader({ business }: { business: BusinessConfig }) {
  const pathname = usePathname();
  const { t } = useI18n();
  const [shopOpen, setShopOpen] = useState(false);
  const shopRef = useRef<HTMLDivElement>(null);
  const lines = useCart((state) => state.lines);
  const setCartOpen = useCart((state) => state.setOpen);
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  const isAdmin = pathname.startsWith("/admin");
  const isBoutique = business.businessType === "boutique";

  const secondaryLinks = [
    { href: "/menu?sort=new", label: t("nav.newArrivals") },
    { href: "/about", label: t("nav.about") },
    { href: "/contact", label: t("nav.contact") },
  ];

  useEffect(() => {
    if (!shopOpen) return;
    const onPointer = (event: MouseEvent) => {
      if (shopRef.current && !shopRef.current.contains(event.target as Node)) setShopOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, [shopOpen]);

  if (isAdmin) return null;

  if (!isBoutique) return null;

  return (
    <>
      {business.announcement.enabled && (
        <div className="boutique-announcement">{business.announcement.text}</div>
      )}
      <header className="boutique-header">
        <BoutiqueHeaderFlorals />
        <div className="container-site boutique-header__top">
          <Link href="/" className="boutique-header__logo" aria-label={t("footer.homeAria", { name: business.name })}>
            <Image
              src={business.logos.primary ?? "/branding/moni-zuluaga-logo.png"}
              alt={business.name}
              width={1024}
              height={341}
              sizes="(max-width: 639px) 58vw, 280px"
              quality={100}
              unoptimized
              className="boutique-header__logo-img"
              priority
            />
          </Link>

          <div className="boutique-header__actions">
            <LanguageToggle className="boutique-header__lang hidden sm:inline-flex" />
            <Link href="/menu" className="boutique-header__icon-btn" aria-label={t("common.search")}>
              <Search size={20} strokeWidth={1.5} />
            </Link>
            <Link href="/account" className="boutique-header__icon-btn hidden sm:flex" aria-label={t("nav.account")}>
              <UserRound size={20} strokeWidth={1.5} />
            </Link>
            {business.features.cartEnabled && (
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="boutique-header__icon-btn boutique-header__bag"
                aria-label={t("nav.openBag", { count })}
              >
                <ShoppingBag size={20} strokeWidth={1.5} />
                {count > 0 && <span className="boutique-header__badge">{count}</span>}
              </button>
            )}
          </div>
        </div>

        <nav className="boutique-header__nav" aria-label={t("nav.mainNav")}>
          <div className="container-site boutique-header__nav-inner">
            <Link
              href="/"
              className={cn(
                "boutique-header__nav-link",
                pathname === "/" ? "boutique-header__nav-link--active" : undefined,
              )}
            >
              {t("nav.home")}
            </Link>
            <div className="boutique-header__shop" ref={shopRef}>
              <button
                type="button"
                className="boutique-header__nav-link boutique-header__nav-link--shop"
                aria-expanded={shopOpen}
                onClick={() => setShopOpen((open) => !open)}
              >
                {t("nav.shop")}
                <ChevronDown size={14} className={cn("transition", shopOpen && "rotate-180")} aria-hidden />
              </button>
              {shopOpen && (
                <div className="boutique-header__dropdown">
                  {boutiqueShopNav.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="boutique-header__dropdown-link"
                      onClick={() => setShopOpen(false)}
                    >
                      {t(`boutique.shopNav.${link.labelKey}`)}
                    </Link>
                  ))}
                </div>
              )}
            </div>
            {secondaryLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "boutique-header__nav-link",
                  pathname === link.href || pathname.startsWith(`${link.href}/`)
                    ? "boutique-header__nav-link--active"
                    : undefined,
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </nav>
      </header>
    </>
  );
}