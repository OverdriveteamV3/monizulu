"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { BrandWordmark } from "@/components/storefront/brand-wordmark";
import { useI18n } from "@/components/i18n/locale-provider";
import type { BusinessConfig } from "@/types/business";
import { BoutiqueFooterPaymentMethods } from "@/components/navigation/boutique-footer-payment-methods";
import { BoutiqueFooterFlorals } from "@/components/storefront/boutique-footer-florals";

export function SiteFooter({ business }: { business: BusinessConfig }) {
  const { t } = useI18n();
  const isBoutique = business.businessType === "boutique";

  return (
    <footer className={isBoutique ? "boutique-footer" : "bg-[#050505] text-white"}>
      {isBoutique && <BoutiqueFooterFlorals />}
      <div
        className={
          isBoutique
            ? "boutique-footer__main container-site"
            : "container-site grid gap-10 py-12 lg:grid-cols-[1.2fr_0.8fr_1fr] lg:gap-12"
        }
      >
        <div className={isBoutique ? "boutique-footer__brand" : undefined}>
          {isBoutique && (business.logos.secondary ?? business.logos.primary) ? (
            <div className="boutique-footer__logo-wrap">
              <Image
                src={business.logos.secondary ?? business.logos.primary!}
                alt={business.name}
                width={1024}
                height={512}
                unoptimized
                className="boutique-footer__logo"
              />
            </div>
          ) : (
            <BrandWordmark />
          )}
          {!isBoutique && (
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70">{business.description}</p>
          )}
          {!isBoutique && (
            <div className="mt-4 flex flex-wrap gap-2">
              {business.social.instagram && (
                <FooterSocialLink href={business.social.instagram} label={t("footer.instagram")}>
                  <InstagramIcon />
                </FooterSocialLink>
              )}
            </div>
          )}
        </div>

        <div
          className={
            isBoutique ? "boutique-footer__col boutique-footer__col--explore" : undefined
          }
        >
          <p
            className={
              isBoutique
                ? "boutique-footer__heading"
                : "mb-3 text-[11px] font-semibold tracking-[0.16em] text-white/50 uppercase"
            }
          >
            {t("footer.explore")}
          </p>
          <nav className={isBoutique ? "boutique-footer__nav" : "flex flex-col gap-2 text-sm text-white/80"}>
            <Link href="/menu" className="hover:text-[var(--primary)]">{t("nav.services")}</Link>
            <Link href="/about" className="hover:text-[var(--primary)]">{t("footer.ourStory")}</Link>
            {business.features.galleryEnabled && (
              <Link href="/gallery" className="hover:text-[var(--primary)]">{t("nav.lookbook")}</Link>
            )}
            {business.features.bookingEnabled && (
              <Link href="/booking" className="hover:text-[var(--primary)]">{t("nav.bookOnline")}</Link>
            )}
            <Link href="/contact" className="hover:text-[var(--primary)]">{t("nav.contact")}</Link>
            <Link href="/login/admin" className="hover:text-[var(--primary)]">
              {t("nav.admin")}
            </Link>
          </nav>
        </div>

        {isBoutique && (
          <div className="boutique-footer__col boutique-footer__col--legal">
            <p className="boutique-footer__heading">{t("footer.legal")}</p>
            <nav className="boutique-footer__nav boutique-footer__nav--legal" aria-label={t("footer.legal")}>
              <Link href="/privacy" className="hover:text-[var(--primary)]">{t("footer.privacy")}</Link>
              <Link href="/terms" className="hover:text-[var(--primary)]">{t("footer.terms")}</Link>
              <Link href="/refund-policy" className="hover:text-[var(--primary)]">{t("footer.refunds")}</Link>
              <Link href="/accessibility" className="hover:text-[var(--primary)]">{t("footer.accessibility")}</Link>
              {business.footer.showOverdrive && (
                <span className="boutique-footer__powered">
                  <span className="boutique-footer__powered-label">{t("footer.poweredByLead")}</span>
                  <a
                    href="https://overdriveio.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-[var(--primary)]"
                  >
                    overdriveio.com <ArrowUpRight size={12} aria-hidden />
                  </a>
                </span>
              )}
            </nav>
          </div>
        )}

        <div
          className={
            isBoutique ? "boutique-footer__col boutique-footer__col--visit" : undefined
          }
        >
          <p
            className={
              isBoutique
                ? "boutique-footer__heading"
                : "mb-3 text-[11px] font-semibold tracking-[0.16em] text-white/50 uppercase"
            }
          >
            {t("footer.visit")}
          </p>
          <p className={isBoutique ? "boutique-footer__text" : "text-sm text-white/80"}>
            <a href={business.contact.mapsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex gap-1 hover:text-[var(--primary)]">
              {business.contact.address}
              <ArrowUpRight size={14} className="mt-0.5 shrink-0" aria-hidden />
            </a>
          </p>
          <p className={isBoutique ? "boutique-footer__text boutique-footer__text--spaced" : "mt-2 text-sm text-white/70"}>
            <a href={`tel:${business.contact.phone.replace(/\D/g, "")}`} className="hover:text-[var(--primary)]">
              {business.contact.phone}
            </a>
          </p>
          <FooterHours hours={business.hours} title={t("footer.hours")} compact={isBoutique} />
          {!isBoutique &&
            (business.features.bookingEnabled ? (
              <Link
                href="/booking"
                className="btn-brand-gradient mt-6 inline-flex min-h-10 items-center justify-center rounded-[var(--radius)] px-6 text-[11px] font-bold tracking-widest uppercase"
              >
                {t("nav.bookOnline")}
              </Link>
            ) : (
              <Link
                href="/menu"
                className="boutique-hero__cta mt-6 text-[11px] tracking-widest uppercase"
              >
                {t("common.orderOnline")}
              </Link>
            ))}
        </div>

        {isBoutique && (
          <div className="boutique-footer__actions">
            <div className="boutique-footer__social-pay">
              <BoutiqueFooterSocial business={business} />
              <BoutiqueFooterPaymentMethods />
            </div>
            {business.features.bookingEnabled && (
              <Link
                href="/booking"
                className="btn-brand-gradient boutique-footer__cta inline-flex min-h-10 items-center justify-center rounded-[var(--radius)] px-6 text-[11px] font-bold tracking-widest uppercase"
              >
                {t("nav.bookOnline")}
              </Link>
            )}
            <p className="boutique-footer__copyright">
              © {new Date().getFullYear()} {business.footer.copyright}
            </p>
          </div>
        )}
      </div>

      {!isBoutique && (
        <div className="border-t border-white/10">
          <div className="container-site flex flex-col gap-3 py-4 text-[11px] text-white/45 md:flex-row md:items-center md:justify-between">
            <p>© {new Date().getFullYear()} {business.footer.copyright}</p>
            <div className="flex flex-wrap items-center gap-5">
              <Link href="/privacy" className="hover:text-white">{t("footer.privacy")}</Link>
              <Link href="/terms" className="hover:text-white">{t("footer.terms")}</Link>
              <Link href="/refund-policy" className="hover:text-white">{t("footer.refunds")}</Link>
              <Link href="/accessibility" className="hover:text-white">{t("footer.accessibility")}</Link>
              {business.footer.showOverdrive && (
                <a href="https://overdriveio.com" className="inline-flex items-center gap-1 hover:text-white">
                  overdriveio.com <ArrowUpRight size={11} />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}

function BoutiqueFooterSocial({ business }: { business: BusinessConfig }) {
  const { t } = useI18n();
  const links = [
    business.social.instagram
      ? { href: business.social.instagram, label: t("footer.instagram"), icon: <InstagramIcon /> }
      : null,
    business.social.facebook
      ? { href: business.social.facebook, label: t("footer.facebook", { name: business.name }), icon: <FacebookIcon /> }
      : null,
    business.social.tiktok
      ? { href: business.social.tiktok, label: t("footer.tiktok"), icon: <TikTokIcon /> }
      : null,
  ].filter(Boolean) as { href: string; label: string; icon: ReactNode }[];

  if (links.length === 0) return <span />;

  return (
    <div className="boutique-footer__social">
      {links.map((link) => (
        <FooterSocialLink key={link.href} href={link.href} label={link.label}>
          {link.icon}
        </FooterSocialLink>
      ))}
    </div>
  );
}

function FooterSocialLink({ href, label, children }: { href: string; label: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white/85 transition hover:border-[var(--primary)] hover:text-[var(--primary)]"
    >
      {children}
    </a>
  );
}

function InstagramIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

function TikTokIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.76a4.85 4.85 0 0 1-1.01-.07z" />
    </svg>
  );
}

function FooterHours({
  hours,
  title,
  compact = false,
}: {
  hours: BusinessConfig["hours"];
  title: string;
  compact?: boolean;
}) {
  return (
    <HoursBlock hours={hours} title={title} compact={compact} />
  );
}

function HoursBlock({
  hours,
  title,
  compact = false,
}: {
  hours: BusinessConfig["hours"];
  title: string;
  compact?: boolean;
}) {
  return (
    <div className={compact ? "boutique-footer__hours" : "mt-5 border-t border-white/10 pt-4"}>
      <p
        className={
          compact
            ? "boutique-footer__heading boutique-footer__heading--hours"
            : "text-[11px] font-semibold tracking-[0.12em] text-white/45 uppercase"
        }
      >
        {title}
      </p>
      <dl className={compact ? "boutique-footer__hours-list" : "mt-2 space-y-2 text-sm"}>
        {hours.map((row) => (
          <div key={row.day} className={compact ? "boutique-footer__hours-row" : "flex justify-between gap-4"}>
            <dt className={compact ? undefined : "text-white/70"}>{row.day}</dt>
            <dd className={compact ? undefined : "text-right text-white/90"}>
              {row.closed ? "Closed" : `${row.opens} – ${row.closes}`}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}