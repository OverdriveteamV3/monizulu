import Image from "next/image";

/** Card artwork: datatrans/payment-logos (CC BY-SA 4.0) — https://github.com/datatrans/payment-logos */

const PAYMENT_METHODS = [
  { label: "Apple Pay", src: "/payments/apple-pay.svg" },
  { label: "Visa", src: "/payments/visa.svg" },
  { label: "Mastercard", src: "/payments/mastercard.svg" },
  { label: "American Express", src: "/payments/american-express.svg" },
] as const;

export function BoutiqueFooterPaymentMethods() {
  return (
    <ul className="boutique-footer__payments" aria-label="Accepted payment methods">
      {PAYMENT_METHODS.map((method) => (
        <li key={method.src}>
          <span className="boutique-footer__payment-badge" title={method.label}>
            <span className="sr-only">{method.label}</span>
            <Image
              src={method.src}
              alt=""
              width={120}
              height={80}
              className="boutique-footer__payment-img"
              unoptimized
            />
          </span>
        </li>
      ))}
    </ul>
  );
}