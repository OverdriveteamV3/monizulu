import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { BusinessConfig } from "@/types/business";

export function BoutiqueHomeHero({ business }: { business: BusinessConfig }) {
  const [titleLine1, titleLine2 = ""] = business.hero.title.split("\n");
  const eleganceMatch = titleLine2.match(/^(.*)(Elegance\.?)(.*)$/i);

  return (
    <section
      className="boutique-hero relative isolate overflow-hidden bg-background min-h-[clamp(20rem,42vw,34rem)] max-md:min-h-[clamp(22rem,68vw,28rem)]"
      aria-labelledby="boutique-hero-heading"
    >
      <Image
        src={business.hero.image}
        alt=""
        fill
        priority
        quality={95}
        sizes="100vw"
        className="boutique-hero__bg object-cover object-[center_20%] lg:object-[72%_center]"
      />
      <div className="boutique-hero__scrim" aria-hidden />
      <div className="container-site boutique-hero__inner relative z-[2] flex min-h-[inherit] items-center py-[clamp(2rem,5vw,3.25rem)]">
        <div className="boutique-hero__copy">
          <p className="boutique-hero__eyebrow">{business.hero.eyebrow}</p>
          <h1 id="boutique-hero-heading" className="boutique-hero__title">
            {titleLine1}
            {titleLine2 && (
              <>
                <br />
                {eleganceMatch ? (
                  <>
                    {eleganceMatch[1]}
                    <em>{eleganceMatch[2]}</em>
                    {eleganceMatch[3]}
                  </>
                ) : (
                  titleLine2
                )}
              </>
            )}
          </h1>
          <p className="boutique-hero__description">{business.hero.description}</p>
          <Link href={business.hero.primaryHref} className="boutique-hero__cta mt-6">
            {business.hero.primaryLabel}
            <ArrowRight size={18} strokeWidth={1.75} aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}