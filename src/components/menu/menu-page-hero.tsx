import Image from "next/image";
import type { BusinessConfig } from "@/types/business";
import { BrandWordmark, heroWordmarkImageClass } from "@/components/storefront/brand-wordmark";

const MENU_HERO_IMAGE = "/images/home/menu-hero-salon-storefront.jpg";

export function MenuPageHero({
  eyebrow,
  title,
  description,
  business,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  business: BusinessConfig;
}) {
  if (business.businessType === "boutique") {
    return (
      <section className="border-b border-border bg-background py-10 md:py-12">
        <div className="container-site max-w-3xl">
          {eyebrow ? (
            <p className="text-[11px] font-semibold tracking-[0.2em] text-primary uppercase">{eyebrow}</p>
          ) : null}
          <h1 className="mt-2 font-serif text-4xl font-medium text-[var(--heading)] md:text-5xl">{title}</h1>
          {description ? (
            <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">{description}</p>
          ) : null}
        </div>
      </section>
    );
  }

  const logoSrc = business.logos.primary ?? "/branding/cafe-de-colombia-logo.png";

  return (
    <section className="relative overflow-hidden border-b border-border/55">
      <div className="pointer-events-none absolute inset-0 bg-[#141414]" aria-hidden>
        <Image
          src={MENU_HERO_IMAGE}
          alt=""
          fill
          priority
          quality={90}
          sizes="100vw"
          className="origin-center scale-[0.84] object-cover object-[center_38%] sm:scale-[0.88] sm:object-[center_42%]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background/92 via-background/72 to-background/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-background/30 via-transparent to-transparent" />
      </div>

      <div className="container-site relative z-10 grid items-center gap-8 py-10 md:py-12 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-12 lg:py-14">
        <div className="max-w-[34rem] rounded-[1.25rem] border border-white/55 bg-white/42 p-7 shadow-[0_18px_50px_rgba(62,39,35,0.09),inset_0_1px_0_rgba(255,255,255,0.65)] backdrop-blur-md backdrop-saturate-150 md:p-9">
          <div className="space-y-3">
            {eyebrow ? (
              <p className="font-serif text-[18px] font-medium italic leading-snug tracking-[-0.01em] text-[#6B4E3D] md:text-[20px]">
                {eyebrow}
              </p>
            ) : null}
            <h1 className="display-title text-balance text-[38px] leading-[1.04] text-[#2F211C] md:text-[48px] lg:text-[52px]">
              {title}
            </h1>
          </div>
          {description && (
            <>
              <div
                className="mt-6 h-px w-full bg-gradient-to-r from-accent/70 via-[#E6DDD2] to-transparent"
                aria-hidden
              />
              <p className="mt-6 max-w-[28rem] text-[15px] leading-[1.7] tracking-[0.01em] text-[#4A443C] md:text-[16px]">
                {description}
              </p>
            </>
          )}
        </div>
        <BrandWordmark
          src={logoSrc}
          name={business.name}
          priority
          className="hero-logo-mark mx-auto shrink-0 transition-transform duration-200 hover:scale-[1.02] lg:mx-0 lg:justify-self-end"
          imageClassName={heroWordmarkImageClass}
        />
      </div>
    </section>
  );
}