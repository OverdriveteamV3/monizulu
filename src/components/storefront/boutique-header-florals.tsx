import Image from "next/image";

const CORNER_SRC = "/images/boutique/floral-corner-top-left.png";
const CORNER_W = 397;
const CORNER_H = 275;

export function BoutiqueHeaderFlorals() {
  return (
    <div className="boutique-header-florals" aria-hidden>
      <div className="boutique-header-florals__glow" />
      <Image
        src={CORNER_SRC}
        alt=""
        width={CORNER_W}
        height={CORNER_H}
        unoptimized
        className="boutique-header-florals__bloom boutique-header-florals__bloom--veil"
      />
      <Image
        src={CORNER_SRC}
        alt=""
        width={CORNER_W}
        height={CORNER_H}
        unoptimized
        className="boutique-header-florals__bloom boutique-header-florals__bloom--main"
        priority
      />
      <Image
        src={CORNER_SRC}
        alt=""
        width={CORNER_W}
        height={CORNER_H}
        unoptimized
        className="boutique-header-florals__bloom boutique-header-florals__bloom--accent"
      />
    </div>
  );
}