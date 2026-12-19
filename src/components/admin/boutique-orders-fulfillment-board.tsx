"use client";

import { useMemo, useState, type ReactNode } from "react";
import {
  Box,
  CheckCircle2,
  ExternalLink,
  Package,
  PackageCheck,
  Search,
  Truck,
  X,
} from "lucide-react";
import { formatMoney } from "@/lib/utils";
import { updateOrderStatus } from "@/app/admin/actions";

import type { FulfillmentOrder } from "@/lib/boutique-admin/types";

export type { FulfillmentOrder };

const PIPELINE_STAGES = [
  { key: "pending", label: "New", tone: "#E9E0D4" },
  { key: "confirmed", label: "Confirmed", tone: "#F5E6C8" },
  { key: "preparing", label: "Packing", tone: "#E8D4B8" },
  { key: "ready_for_pickup", label: "Ready", tone: "#DFA32B" },
  { key: "out_for_delivery", label: "Shipped", tone: "#5C7A6E" },
  { key: "completed", label: "Delivered", tone: "#3E2723" },
] as const;

function isDemoId(id: string) {
  return id.startsWith("demo-");
}

function statusLabel(status: string) {
  const stage = PIPELINE_STAGES.find((s) => s.key === status);
  if (stage) return stage.label;
  if (status === "cancelled") return "Cancelled";
  return status.replaceAll("_", " ");
}

export function BoutiqueOrdersFulfillmentBoard({ orders: initialOrders }: { orders: FulfillmentOrder[] }) {
  const [orders, setOrders] = useState(initialOrders);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [message, setMessage] = useState("");
  const [trackingDraft, setTrackingDraft] = useState<Record<string, string>>({});
  const [detailOrder, setDetailOrder] = useState<FulfillmentOrder | null>(null);
  const [shippingPortalOrder, setShippingPortalOrder] = useState<FulfillmentOrder | null>(null);

  const counts = useMemo(() => {
    const tally: Record<string, number> = {};
    for (const stage of PIPELINE_STAGES) tally[stage.key] = 0;
    for (const order of orders) {
      if (order.fulfillment_status in tally) tally[order.fulfillment_status] += 1;
    }
    return tally;
  }, [orders]);

  const pipelineTotal = PIPELINE_STAGES.reduce((sum, s) => sum + (counts[s.key] ?? 0), 0) || 1;

  const kpis = [
    {
      label: "Open orders",
      value: String(
        (counts.pending ?? 0) + (counts.confirmed ?? 0) + (counts.preparing ?? 0),
      ),
      hint: "Need packing or confirmation",
      icon: Box,
      tone: "mint",
    },
    {
      label: "Ready / pickup",
      value: String(counts.ready_for_pickup ?? 0),
      hint: "Waiting for customer or carrier",
      icon: PackageCheck,
      tone: "sand",
    },
    {
      label: "In transit",
      value: String(counts.out_for_delivery ?? 0),
      hint: "Tracking active",
      icon: Truck,
      tone: "lavender",
    },
    {
      label: "Completed",
      value: String(counts.completed ?? 0),
      hint: "Last 30 days (demo)",
      icon: CheckCircle2,
      tone: "rose",
    },
  ] as const;

  const filtered = orders.filter((order) => {
    const matchesStatus = statusFilter === "all" || order.fulfillment_status === statusFilter;
    const haystack = `${order.order_number} ${order.customer_name} ${order.customer_email} ${order.items_summary ?? ""}`.toLowerCase();
    return matchesStatus && haystack.includes(query.toLowerCase());
  });

  async function changeStatus(orderId: string, status: string) {
    if (!isDemoId(orderId)) {
      const result = await updateOrderStatus(orderId, status);
      setMessage(result.demo ? "Demo mode: connect Supabase to persist changes." : "Order updated.");
    } else {
      setMessage("Demo order updated (not persisted).");
    }
    setOrders((current) =>
      current.map((o) => (o.id === orderId ? { ...o, fulfillment_status: status } : o)),
    );
  }

  function applyTracking(orderId: string, trackingOverride?: string) {
    const tracking = (trackingOverride ?? trackingDraft[orderId] ?? "").trim();
    if (!tracking) return;
    setOrders((current) =>
      current.map((o) =>
        o.id === orderId
          ? { ...o, tracking_number: tracking, fulfillment_status: "out_for_delivery" }
          : o,
      ),
    );
    setTrackingDraft((d) => ({ ...d, [orderId]: tracking }));
    setMessage(`Tracking saved for order — marked shipped.`);
  }

  const parcelsToShip = useMemo(
    () =>
      orders.filter(
        (o) =>
          o.fulfillment_method === "delivery" &&
          o.fulfillment_status !== "completed" &&
          o.fulfillment_status !== "cancelled" &&
          !o.tracking_number,
      ),
    [orders],
  );

  function openShippingPortal(order: FulfillmentOrder) {
    setShippingPortalOrder(order);
  }

  function generateDemoTracking(orderId: string) {
    const digits = orderId.replace(/\D/g, "").slice(-10).padStart(10, "0");
    return `940011189922${digits}`;
  }

  function printLabelsForAll() {
    for (const parcel of parcelsToShip) {
      applyTracking(parcel.id, generateDemoTracking(parcel.id));
    }
    setMessage(
      parcelsToShip.length
        ? `Demo labels created for ${parcelsToShip.length} parcel${parcelsToShip.length === 1 ? "" : "s"}.`
        : "No open delivery parcels need labels.",
    );
    setShippingPortalOrder(null);
  }

  return (
    <div className="boutique-orders-admin">
      <div className="salon-admin-kpi">
        {kpis.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className={`salon-admin-kpi__card salon-admin-kpi__card--${card.tone}`}>
              <div className="salon-admin-kpi__top">
                <span>{card.label}</span>
                <Icon size={18} strokeWidth={1.6} />
              </div>
              <p className="salon-admin-kpi__value">{card.value}</p>
              <p className="salon-admin-kpi__delta">{card.hint}</p>
            </div>
          );
        })}
      </div>

      <section className="salon-admin-panel boutique-orders-admin__pipeline">
        <div className="salon-admin-panel__head">
          <h2 className="salon-admin-panel__title">Fulfillment pipeline</h2>
          <span className="salon-admin-panel__meta">{orders.length} orders in queue</span>
        </div>
        <div
          className="boutique-orders-admin__pipeline-bar"
          role="img"
          aria-label="Order counts by fulfillment stage"
        >
          {PIPELINE_STAGES.map((stage) => {
            const count = counts[stage.key] ?? 0;
            if (!count) return null;
            return (
              <PipelineSegment
                key={stage.key}
                label={stage.label}
                count={count}
                widthPct={(count / pipelineTotal) * 100}
                color={stage.tone}
              />
            );
          })}
        </div>
        <ul className="boutique-orders-admin__pipeline-legend">
          {PIPELINE_STAGES.map((stage) => (
            <li key={stage.key}>
              <span className="boutique-orders-admin__swatch" style={{ background: stage.tone }} />
              {stage.label}
              <strong>{counts[stage.key] ?? 0}</strong>
            </li>
          ))}
        </ul>
      </section>

      <section className="salon-admin-panel">
        <div className="boutique-orders-admin__toolbar">
          <label className="boutique-orders-admin__search">
            <Search size={16} aria-hidden />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search order, customer, or item…"
            />
          </label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="boutique-orders-admin__select"
          >
            <option value="all">All statuses</option>
            {PIPELINE_STAGES.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <OrdersTableWrap>
          <thead>
            <tr>
              <th>Order</th>
              <th>Items</th>
              <th>Ship to</th>
              <th>Total</th>
              <th>Status</th>
              <th>Tracking</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((order) => (
              <tr
                key={order.id}
                className="boutique-orders-admin__row"
                tabIndex={0}
                onClick={() => setDetailOrder(order)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setDetailOrder(order);
                  }
                }}
              >
                <td>
                  <span className="boutique-orders-admin__order-num">{order.order_number}</span>
                  <span className="boutique-orders-admin__sub">
                    {order.customer_name}
                    <br />
                    {new Date(order.created_at).toLocaleString("en-US", {
                      month: "short",
                      day: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </span>
                </td>
                <td className="boutique-orders-admin__items">{order.items_summary ?? "—"}</td>
                <td>
                  <span className="boutique-orders-admin__method">
                    <Package size={14} aria-hidden />
                    {order.fulfillment_method === "pickup" ? "Pickup" : "Delivery"}
                  </span>
                  <span className="boutique-orders-admin__sub">{order.ship_to ?? "—"}</span>
                </td>
                <td>{formatMoney(order.total_cents)}</td>
                <td onClick={(e) => e.stopPropagation()}>
                  <select
                    className="boutique-orders-admin__select boutique-orders-admin__select--compact"
                    value={order.fulfillment_status}
                    onChange={(e) => changeStatus(order.id, e.target.value)}
                  >
                    <option value="pending">New</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="preparing">Packing</option>
                    <option value="ready_for_pickup">Ready / pickup</option>
                    <option value="out_for_delivery">Shipped</option>
                    <option value="completed">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                  <span className="boutique-orders-admin__sub">{statusLabel(order.fulfillment_status)}</span>
                </td>
                <td onClick={(e) => e.stopPropagation()}>
                  {order.fulfillment_method === "delivery" ? (
                    <div className="boutique-orders-admin__tracking">
                      <input
                        className="boutique-orders-admin__tracking-input"
                        placeholder="Tracking #"
                        value={trackingDraft[order.id] ?? order.tracking_number ?? ""}
                        onChange={(e) =>
                          setTrackingDraft((d) => ({ ...d, [order.id]: e.target.value }))
                        }
                      />
                      <button
                        type="button"
                        className="boutique-orders-admin__ship-btn"
                        onClick={() => openShippingPortal(order)}
                      >
                        Ship
                      </button>
                    </div>
                  ) : (
                    <span className="boutique-orders-admin__sub">In-store pickup</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </OrdersTableWrap>
        {!filtered.length && (
          <p className="boutique-orders-admin__empty">No orders match these filters.</p>
        )}
      </section>

      {message && <p className="boutique-orders-admin__message">{message}</p>}

      {detailOrder && (
        <OrderDetailOverlay
          order={detailOrder}
          onClose={() => setDetailOrder(null)}
          onOpenShipping={() => {
            setDetailOrder(null);
            openShippingPortal(detailOrder);
          }}
          statusLabel={statusLabel(detailOrder.fulfillment_status)}
        />
      )}

      {shippingPortalOrder && (
        <ShippingPortalOverlay
          focusOrder={shippingPortalOrder}
          parcels={parcelsToShip}
          onClose={() => setShippingPortalOrder(null)}
          onPrintAll={printLabelsForAll}
          onPrintOne={(order) => {
            applyTracking(order.id, generateDemoTracking(order.id));
            setMessage(`Label created for ${order.order_number}.`);
          }}
        />
      )}
    </div>
  );
}

function OrderDetailOverlay({
  order,
  onClose,
  onOpenShipping,
  statusLabel: statusText,
}: {
  order: FulfillmentOrder;
  onClose: () => void;
  onOpenShipping: () => void;
  statusLabel: string;
}) {
  const lineItems = (order.items_summary ?? "—").split("·").map((s) => s.trim()).filter(Boolean);

  return (
    <AdminModal title={`Order ${order.order_number}`} onClose={onClose}>
      <dl className="boutique-orders-admin__detail-grid">
        <DetailItem label="Customer" value={order.customer_name} />
        <DetailItem label="Email" value={order.customer_email} />
        <DetailItem
          label="Placed"
          value={new Date(order.created_at).toLocaleString("en-US", {
            dateStyle: "medium",
            timeStyle: "short",
          })}
        />
        <DetailItem label="Payment" value={order.payment_status} />
        <DetailItem label="Fulfillment" value={statusText} />
        <DetailItem
          label="Method"
          value={order.fulfillment_method === "pickup" ? "Store pickup" : "Delivery"}
        />
        <DetailItem label="Ship to" value={order.ship_to ?? "—"} />
        <DetailItem label="Total" value={formatMoney(order.total_cents)} />
        <DetailItem label="Tracking" value={order.tracking_number || "Not shipped yet"} />
      </dl>
      <div className="boutique-orders-admin__detail-items">
        <p className="boutique-orders-admin__detail-items-title">Line items</p>
        <ul>
          {lineItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <div className="boutique-orders-admin__modal-actions">
        {order.fulfillment_method === "delivery" && (
          <button type="button" className="boutique-orders-admin__ship-btn" onClick={onOpenShipping}>
            Open shipping portal
          </button>
        )}
        <button type="button" className="boutique-orders-admin__modal-close-btn" onClick={onClose}>
          Close
        </button>
      </div>
    </AdminModal>
  );
}

function ShippingPortalOverlay({
  focusOrder,
  parcels,
  onClose,
  onPrintAll,
  onPrintOne,
}: {
  focusOrder: FulfillmentOrder;
  parcels: FulfillmentOrder[];
  onClose: () => void;
  onPrintAll: () => void;
  onPrintOne: (order: FulfillmentOrder) => void;
}) {
  const carrier = "USPS Ground Advantage";

  return (
    <AdminModal title="Shipping labels" onClose={onClose} wide>
      <p className="boutique-orders-admin__portal-lead">
        Demo shipping portal — connect ShipStation, Shippo, or USPS Click-N-Ship for live labels.
      </p>
      <section className="boutique-orders-admin__portal-focus">
        <h3 className="boutique-orders-admin__portal-subtitle">Current order</h3>
        <p className="boutique-orders-admin__portal-order">
          <strong>{focusOrder.order_number}</strong> · {focusOrder.customer_name}
        </p>
        <p className="boutique-orders-admin__sub">{focusOrder.ship_to}</p>
        <p className="boutique-orders-admin__sub">{focusOrder.items_summary}</p>
        <dl className="boutique-orders-admin__portal-meta">
          <div>
            <dt>Carrier</dt>
            <dd>{carrier}</dd>
          </div>
          <div>
            <dt>Parcels</dt>
            <dd>1</dd>
          </div>
          <div>
            <dt>Weight</dt>
            <dd>1.2 lb (est.)</dd>
          </div>
        </dl>
        <div className="boutique-orders-admin__modal-actions">
          <button
            type="button"
            className="boutique-orders-admin__ship-btn"
            onClick={() => onPrintOne(focusOrder)}
          >
            Print label
          </button>
          <a
            className="boutique-orders-admin__portal-link"
            href="https://cns.usps.com/label/label-main-page"
            target="_blank"
            rel="noopener noreferrer"
          >
            USPS Click-N-Ship <ExternalLink size={14} />
          </a>
        </div>
      </section>
      <section className="boutique-orders-admin__portal-batch">
        <h3 className="boutique-orders-admin__portal-subtitle">
          All parcels awaiting labels ({parcels.length})
        </h3>
        {parcels.length === 0 ? (
          <p className="boutique-orders-admin__sub">Every delivery order has a label or is complete.</p>
        ) : (
          <ul className="boutique-orders-admin__parcel-list">
            {parcels.map((parcel) => (
              <li key={parcel.id}>
                <span>
                  <strong>{parcel.order_number}</strong>
                  <span className="boutique-orders-admin__sub">{parcel.ship_to}</span>
                </span>
                <button
                  type="button"
                  className="boutique-orders-admin__parcel-btn"
                  onClick={() => onPrintOne(parcel)}
                >
                  Label
                </button>
              </li>
            ))}
          </ul>
        )}
        <button
          type="button"
          className="boutique-orders-admin__ship-btn boutique-orders-admin__ship-btn--wide"
          onClick={onPrintAll}
          disabled={!parcels.length}
        >
          Print labels for all parcels
        </button>
      </section>
    </AdminModal>
  );
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function AdminModal({
  title,
  onClose,
  wide,
  children,
}: {
  title: string;
  onClose: () => void;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="boutique-orders-admin__overlay" role="presentation" onClick={onClose}>
      <div
        className={`boutique-orders-admin__modal${wide ? " boutique-orders-admin__modal--wide" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="boutique-orders-admin__modal-head">
          <h2 id="order-modal-title" className="boutique-orders-admin__modal-title">
            {title}
          </h2>
          <button type="button" className="boutique-orders-admin__modal-x" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </header>
        <div className="boutique-orders-admin__modal-body">{children}</div>
      </div>
    </div>
  );
}

function PipelineSegment({
  label,
  count,
  widthPct,
  color,
}: {
  label: string;
  count: number;
  widthPct: number;
  color: string;
}) {
  return (
    <div
      className="boutique-orders-admin__pipeline-segment"
      style={{ width: `${widthPct}%`, background: color }}
      title={`${label}: ${count}`}
    >
      {widthPct > 12 && <span>{count}</span>}
    </div>
  );
}

function OrdersTableWrap({ children }: { children: ReactNode }) {
  return (
    <div className="boutique-orders-admin__table-wrap">
      <table className="salon-admin-table boutique-orders-admin__table">{children}</table>
    </div>
  );
}