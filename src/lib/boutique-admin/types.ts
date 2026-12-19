export type FulfillmentOrder = {
  id: string;
  order_number: string;
  customer_name: string;
  customer_email: string;
  total_cents: number;
  payment_status: string;
  fulfillment_status: string;
  fulfillment_method: string;
  created_at: string;
  items_summary?: string;
  ship_to?: string;
  tracking_number?: string;
};