"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, LockKeyhole } from "lucide-react";
import { checkoutSchema } from "@/lib/validation/schemas";
import { useCart } from "@/stores/cart-store";
import { products } from "@/config/demo-data";
import { demoBusiness as b } from "@/config/business";
import { quoteCart } from "@/services/catalog/pricing";
import { formatMoney } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { PhoneInput } from "@/components/ui/phone-input";

const checkoutFormSchema = checkoutSchema.omit({ lines: true, idempotencyKey: true });
type CheckoutInput = z.input<typeof checkoutFormSchema>;
const field = "mt-2 min-h-12 w-full border bg-surface px-3 text-sm focus:border-primary focus:outline-none";

export function CheckoutForm() {
  const router = useRouter(); const { lines, clear } = useCart(); const [step, setStep] = useState(1); const [error, setError] = useState(""); const [submitting, setSubmitting] = useState(false);
  const { register, handleSubmit, watch, trigger, formState: { errors } } = useForm<CheckoutInput>({ resolver: zodResolver(checkoutFormSchema), defaultValues: { fulfillment: "pickup", tipCents: 0 }, mode: "onBlur" });
  const fulfillment = watch("fulfillment"); const tip = Number(watch("tipCents") ?? 0);
  const quote = useMemo(() => quoteCart(lines, products, b.tax.rateBasisPoints, fulfillment === "delivery" ? b.delivery.feeCents : 0, 0, tip), [lines, fulfillment, tip]);
  async function next() {
    const valid =
      step === 1
        ? await trigger(["customer.name", "customer.email", "customer.phone"])
        : await trigger("fulfillment");
    if (valid) setStep((current) => Math.min(3, current + 1));
  }
  async function submit(values: CheckoutInput) {
    setSubmitting(true); setError("");
    try { const response = await fetch("/api/checkout/session", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...values, lines, tipCents: tip, idempotencyKey: crypto.randomUUID() }) }); const data = await response.json(); if (!response.ok && response.status !== 202) throw new Error(data.error || "Payment could not be started."); if (data.previewUrl) { router.push(data.previewUrl); return; } clear(); window.location.assign(data.url); } catch (reason) { setError(reason instanceof Error ? reason.message : "Please try again."); setSubmitting(false); }
  }
  if (!lines.length) return <div className="py-20 text-center"><h2 className="font-serif text-4xl">Your bag is empty.</h2><p className="mt-3 text-sm text-muted-foreground">Add something delicious before heading to checkout.</p><Button className="mt-6" onClick={() => router.push("/menu")}>Browse the menu</Button></div>;
  return <form onSubmit={handleSubmit(submit)} className="grid gap-12 lg:grid-cols-[1.2fr_.8fr] lg:gap-20">
    <div><ol className="mb-10 grid grid-cols-3 border-b">{["Your details", "Fulfillment", "Payment"].map((label, index) => <li key={label} className={`border-b-2 pb-3 text-[10px] sm:text-xs ${step >= index + 1 ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}><span className="mr-1">{index + 1}.</span>{label}</li>)}</ol>
      {step === 1 && <section><h2 className="font-serif text-3xl">Customer information</h2><div className="mt-6 space-y-5"><label className="block text-xs">Full name<input autoComplete="name" className={field} {...register("customer.name")} />{errors.customer?.name && <span className="text-error">{errors.customer.name.message}</span>}</label><label className="block text-xs">Email address<input autoComplete="email" type="email" className={field} {...register("customer.email")} />{errors.customer?.email && <span className="text-error">{errors.customer.email.message}</span>}</label><label className="block text-xs">Telephone<PhoneInput autoComplete="tel" className={field} {...register("customer.phone")} />{errors.customer?.phone && <span className="text-error">{errors.customer.phone.message}</span>}</label></div></section>}
      {step === 2 && <section><h2 className="font-serif text-3xl">How would you like your order?</h2><div className="mt-6 grid gap-3 sm:grid-cols-2">{b.features.pickupEnabled && <label className={`cursor-pointer border p-5 ${fulfillment === "pickup" ? "border-primary bg-primary/5" : ""}`}><input type="radio" value="pickup" className="accent-[var(--primary)]" {...register("fulfillment")} /><span className="ml-2 font-serif text-2xl">Pickup</span></label>}{b.features.deliveryEnabled && <label className={`cursor-pointer border p-5 ${fulfillment === "delivery" ? "border-primary bg-primary/5" : ""}`}><input type="radio" value="delivery" className="accent-[var(--primary)]" {...register("fulfillment")} /><span className="ml-2 font-serif text-2xl">Delivery</span>{b.delivery.feeCents > 0 && <p className="mt-3 text-xs leading-5 text-muted-foreground">+{formatMoney(b.delivery.feeCents)} added to your total</p>}</label>}</div></section>}
      {step === 3 && <section><h2 className="font-serif text-3xl">Review & payment</h2><div className="mt-5 border bg-surface p-5 text-sm"><p className="flex items-center gap-2"><Check size={15} className="text-success" />{fulfillment === "pickup" ? "Pickup" : "Delivery"}</p><p className="mt-2 text-xs text-muted-foreground">Secure payment is handled by Stripe. Apple Pay and Google Pay appear when your device and browser support them.</p></div>{b.payment.tippingEnabled && <fieldset className="mt-6"><legend className="text-xs">Add a tip for the team</legend><div className="mt-3 flex gap-2">{[0, 100, 200, 300].map((amount) => <label key={amount} className={`flex min-h-11 flex-1 cursor-pointer items-center justify-center border text-xs ${tip === amount ? "border-primary bg-primary/5" : ""}`}><input type="radio" value={amount} className="sr-only" {...register("tipCents", { valueAsNumber: true })} />{amount ? formatMoney(amount) : "No tip"}</label>)}</div></fieldset>}<div className="mt-6 flex items-start gap-3 text-xs leading-5 text-muted-foreground"><LockKeyhole size={16} className="mt-0.5 shrink-0" /><p>You’ll be redirected to Stripe Checkout. Your card details never touch our servers.</p></div></section>}
      {error && <p role="alert" className="mt-5 border border-error/30 bg-error/5 p-3 text-sm text-error">{error}</p>}<div className="mt-8 flex justify-between gap-4">{step > 1 ? <Button type="button" variant="outline" onClick={() => setStep(step - 1)}>Back</Button> : <span />}{step < 3 ? <Button key="next" type="button" onClick={next}>Continue</Button> : <Button key="pay" type="submit" disabled={submitting}>{submitting ? "Starting secure checkout…" : `Continue to payment · ${formatMoney(quote.totalCents)}`}</Button>}</div>
    </div>
    <aside className="h-fit bg-surface p-6 lg:sticky lg:top-28"><h2 className="font-serif text-2xl">Your order</h2><div className="mt-5 space-y-4">{quote.items.map((item) => <div key={item.key} className="flex justify-between gap-4 text-xs"><span>{item.quantity} × {item.product.name}</span><span>{formatMoney(item.lineTotalCents)}</span></div>)}</div><div className="mt-6 space-y-3 border-t pt-5 text-xs"><div className="flex justify-between"><span>Subtotal</span><span>{formatMoney(quote.subtotalCents)}</span></div>{quote.deliveryCents > 0 && <div className="flex justify-between"><span>Delivery</span><span>{formatMoney(quote.deliveryCents)}</span></div>}<div className="flex justify-between"><span>Estimated tax</span><span>{formatMoney(quote.taxCents)}</span></div>{quote.tipCents > 0 && <div className="flex justify-between"><span>Tip</span><span>{formatMoney(quote.tipCents)}</span></div>}<div className="flex justify-between border-t pt-4 text-base font-semibold"><span>Total</span><span>{formatMoney(quote.totalCents)}</span></div></div></aside>
  </form>;
}
