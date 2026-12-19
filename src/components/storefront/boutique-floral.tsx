import Image from "next/image";
import { cn } from "@/lib/utils";

export function BoutiqueFloral({
  variant,
  className,
}: {
  variant: "header-left" | "section-right" | "footer-right";
  className?: string;
}) {
  const src =
    variant === "section-right" || variant === "footer-right"
      ? "/images/boutique/floral-bottom-right-v2.jpg"
      : "/images/boutique/floral-corner-top-left.png";

  const width = variant === "header-left" ? 397 : 160;
  const height = variant === "header-left" ? 275 : 160;

  return (
    <Image
      src={src}
      alt=""
      aria-hidden
      width={width}
      height={height}
      unoptimized
      className={cn(
        "boutique-floral pointer-events-none absolute h-auto w-auto select-none",
        variant === "header-left" && "boutique-floral--header-left",
        variant === "section-right" && "boutique-floral--section-right",
        variant === "footer-right" && "boutique-floral--footer-right",
        className,
      )}
      sizes="120px"
    />
  );
}