import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { checkoutSchema } from "@/lib/validation/schemas";
import { catalogService } from "@/services/catalog/catalog-service";
import { demoBusiness } from "@/config/business";
import { quoteCart } from "@/services/catalog/pricing";
import { getStripe, isStripeConfigured } from "@/lib/stripe/server";
import { createAdminClient, isSupabaseConfigured } from "@/lib/supabase/admin";
import { rateLimit,tooManyRequests } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (!await rateLimit(request,"checkout",10)) return tooManyRequests();
  if (!demoBusiness.features.checkoutEnabled) return NextResponse.json({ error: "Checkout is unavailable." }, { status: 404 });
  const parsed = checkoutSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Please check your checkout details.", issues: parsed.error.flatten() }, { status: 400 });
  const input = parsed.data;
  const deliveryZones = demoBusiness.delivery.postalCodes;
  if (
    input.fulfillment === "delivery" &&
    input.address &&
    deliveryZones.length > 0 &&
    !deliveryZones.includes(input.address.postalCode)
  ) {
    return NextResponse.json({ error: "This address is outside our delivery area." }, { status: 400 });
  }
  if (!isSupabaseConfigured() || !isStripeConfigured()) return NextResponse.json({ demo: true, previewUrl: `/order-confirmation/demo-preview` }, { status: 202 });
  try {
    const deliveryFee = input.fulfillment === "delivery" ? (input.lines.length && demoBusiness.delivery.freeThresholdCents ? 0 : demoBusiness.delivery.feeCents) : 0;
    const products = await catalogService.listProducts();
    const quote = quoteCart(input.lines, products, demoBusiness.tax.rateBasisPoints, deliveryFee, 0, input.tipCents);
    if (input.fulfillment === "delivery" && quote.subtotalCents < demoBusiness.delivery.minimumCents) return NextResponse.json({ error: "Delivery minimum not met." }, { status: 400 });
    const client = createAdminClient()!;
    const orderId = randomUUID();
    const { error } = await client.rpc("create_order_pending", { p_order_id: orderId, p_business_id: demoBusiness.id, p_customer: input.customer, p_fulfillment: input.fulfillment, p_scheduled_for: input.scheduledFor ? input.scheduledFor : null, p_address: input.address ?? null, p_quote: { subtotal: quote.subtotalCents, discount: quote.discountCents, delivery: quote.deliveryCents, tax: quote.taxCents, tip: quote.tipCents, total: quote.totalCents }, p_items: quote.items.map((item) => ({ product_id: item.productId, name: item.product.name, unit_price: item.unitPriceCents, quantity: item.quantity, instructions: item.instructions, modifiers: item.modifiers.map((selection) => ({ group: item.product.modifierGroups.find((group) => group.id === selection.groupId)?.name, option: item.product.modifierGroups.find((group) => group.id === selection.groupId)?.options.find((option) => option.id === selection.optionId)?.name, price: item.product.modifierGroups.find((group) => group.id === selection.groupId)?.options.find((option) => option.id === selection.optionId)?.priceCents })) })), p_idempotency_key: input.idempotencyKey });
    if (error) throw error;
    const stripe = getStripe()!;
    const session = await stripe.checkout.sessions.create({ mode: "payment", customer_email: input.customer.email, line_items: quote.items.map((item) => ({ quantity: item.quantity, price_data: { currency: "usd", unit_amount: item.unitPriceCents, product_data: { name: item.product.name, description: item.instructions || undefined } } })), ...(quote.taxCents + quote.deliveryCents + quote.tipCents > 0 ? [{ quantity: 1, price_data: { currency: "usd", unit_amount: quote.taxCents + quote.deliveryCents + quote.tipCents, product_data: { name: "Tax, fulfillment & tip" } } }] : []), success_url: `${process.env.NEXT_PUBLIC_APP_URL}/order-confirmation/${orderId}?session_id={CHECKOUT_SESSION_ID}`, cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/checkout?cancelled=1`, metadata: { order_id: orderId, business_id: demoBusiness.id }, payment_intent_data: { metadata: { order_id: orderId, business_id: demoBusiness.id } }, expires_at: Math.floor(Date.now() / 1000) + 1800 }, { idempotencyKey: input.idempotencyKey });
    await client.from("payments").update({ provider_session_id: session.id }).eq("order_id", orderId);
    return NextResponse.json({ url: session.url });
  } catch (error) { console.error("Checkout session creation failed", error instanceof Error ? error.message : "Unknown error"); return NextResponse.json({ error: "Payment could not be started. Please try again." }, { status: 500 }); }
}
