import Image from "next/image";

const BOUQUET_SRC = "/images/boutique/floral-footer-roses-bouquet.png";
const BOUQUET_W = 988;
const BOUQUET_H = 744;

export function BoutiqueFooterFlorals() {
  return (
    <div className="boutique-footer-florals" aria-hidden>
      <Image
        src={BOUQUET_SRC}
        alt=""
        width={BOUQUET_W}
        height={BOUQUET_H}
        unoptimized
        className="boutique-footer-florals__bouquet"
      />
    </div>
  );
}