import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { AtSign, Clock, MapPin, Phone } from "lucide-react";
import { PageIntro } from "@/components/storefront/page-intro";
import { SectionHeading } from "@/components/ui/section-heading";
import { Button } from "@/components/ui/button";
import { demoBusiness } from "@/config/business";
import { getServerI18n } from "@/i18n/server";
import { localizeBusiness } from "@/i18n/localize-business";

export const metadata: Metadata = {
  title: "About",
  description:
    "Moni Zuluaga Colombian Boutique — authentic Colombian shapewear, fashion, and beauty in Jackson Heights, NY.",
};

export default async function AboutPage() {
  const { locale, t } = await getServerI18n();
  const b = localizeBusiness(demoBusiness, locale);
  const tel = b.contact.phone.replace(/\D/g, "");
  const instagramHandle = b.social.instagram
    ? b.social.instagram.replace(/^https?:\/\/(www\.)?instagram\.com\//i, "@").replace(/\/$/, "")
    : "";

  return (
    <>
      <PageIntro
        eyebrow={t("pages.about.eyebrow")}
        title={t("pages.about.title")}
        description={t("pages.about.description")}
      />

      <div className="container-site">
        <div className="relative aspect-[16/10] min-h-[320px] overflow-hidden rounded-2xl md:min-h-[400px] lg:min-h-[460px]">
          <Image
            src="/images/home/about-boutique-studio.jpg"
            alt="Moni Zuluaga Colombian Boutique"
            fill
            priority
            quality={90}
            sizes="(max-width: 1206px) 100vw, 1206px"
            className="object-cover object-center"
          />
        </div>
      </div>

      <section className="section-space">
        <div className="container-site grid gap-12 lg:grid-cols-[1fr_1.25fr] lg:items-start">
          <SectionHeading
            eyebrow={t("pages.about.sectionEyebrow")}
            title={t("pages.about.sectionTitle")}
          />
          <div className="max-w-xl text-[15px] leading-8 text-muted-foreground">
            <p>{t("pages.about.body")}</p>
            <p className="mt-8 font-serif text-2xl leading-snug text-foreground md:text-[1.65rem]">
              {t("pages.about.tagline")}
            </p>
          </div>
        </div>
      </section>

      <section className="border-t border-border/60 bg-surface section-space">
        <div className="container-site grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="eyebrow text-primary">{t("pages.about.visitEyebrow")}</p>
            <h2 className="mt-3 font-serif text-3xl text-foreground md:text-4xl">{t("pages.about.visitTitle")}</h2>
            <ul className="mt-8 space-y-5 text-sm">
              <li className="flex gap-3">
                <Clock size={18} className="mt-0.5 shrink-0 text-primary" aria-hidden />
                <SalonHours items={b.hours} label={t("pages.about.hours")} />
              </li>
              <li className="flex gap-3">
                <MapPin size={18} className="mt-0.5 shrink-0 text-primary" aria-hidden />
                <span>
                  <span className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {t("pages.about.address")}
                  </span>
                  <a
                    href={b.contact.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 block leading-6 hover:text-primary"
                  >
                    {b.contact.address}
                  </a>
                </span>
              </li>
              <li className="flex gap-3">
                <Phone size={18} className="mt-0.5 shrink-0 text-primary" aria-hidden />
                <span>
                  <span className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {t("pages.about.phone")}
                  </span>
                  <a href={`tel:${tel}`} className="mt-1 block font-medium hover:text-primary">
                    {b.contact.phone}
                  </a>
                </span>
              </li>
              {b.social.instagram && (
                <li className="flex gap-3">
                  <AtSign size={18} className="mt-0.5 shrink-0 text-primary" aria-hidden />
                  <span>
                    <span className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      {t("pages.about.instagram")}
                    </span>
                    <a
                      href={b.social.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 block hover:text-primary"
                    >
                      {instagramHandle}
                    </a>
                  </span>
                </li>
              )}
            </ul>
          </div>

          <h2 className="sr-only">{t("pages.about.visitEyebrow")}</h2>
          <div className="flex flex-col justify-center gap-3 sm:flex-row lg:flex-col lg:items-stretch xl:flex-row">
            <Button asChild variant="accent" className="min-h-12 flex-1">
              <a href={`tel:${tel}`}>{t("pages.about.callCta")}</a>
            </Button>
            <Button asChild variant="outline" className="min-h-12 flex-1">
              <Link href="/directions">{t("pages.about.directionsCta")}</Link>
            </Button>
            {b.features.bookingEnabled && (
              <Button asChild variant="outline" className="min-h-12 flex-1">
                <Link href="/booking">{t("pages.about.bookCta")}</Link>
              </Button>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

function SalonHours({
  label,
  items,
}: {
  label: string;
  items: { day: string; opens: string; closes: string; closed?: boolean }[];
}) {
  return (
    <span>
      <span className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</span>
      <ul className="mt-2 space-y-1.5 leading-6">
        {items.map((row) => (
          <li key={row.day}>
            <span className="font-medium text-foreground">{row.day}</span>
            {" · "}
            {row.closed ? (
              <span className="text-muted-foreground">{row.opens}</span>
            ) : (
              <span className="text-muted-foreground">
                {row.opens} – {row.closes}
              </span>
            )}
          </li>
        ))}
      </ul>
    </span>
  );
}