import { DEMO_FULFILLMENT_ORDERS } from "@/lib/boutique-admin/demo-orders";
import type { FulfillmentOrder } from "@/lib/boutique-admin/types";

type DbOrder = {
  id: string;
  order_number: string;
  customer_name: string;
  customer_email: string;
  total_cents: number;
  payment_status: string;
  fulfillment_status: string;
  fulfillment_method: string;
  created_at: string;
};

export function fulfillmentOrdersForAdmin(dbOrders: DbOrder[] | null | undefined): FulfillmentOrder[] {
  if (!dbOrders?.length) {
    return [...DEMO_FULFILLMENT_ORDERS];
  }
  return dbOrders.map((row) => ({
    ...row,
    items_summary: "Website order",
    ship_to: row.fulfillment_method === "pickup" ? "Store pickup — Jackson Heights" : "Shipping address on file",
    tracking_number: "",
  }));
}