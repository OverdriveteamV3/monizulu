import Link from "next/link";
import { ArrowUpRight, CircleDollarSign, ShoppingBag, TrendingUp, Wallet } from "lucide-react";
import { demoBusiness } from "@/config/business";
import { formatMoney } from "@/lib/utils";
import { RevenueChart } from "@/components/admin/revenue-chart";
import { ExpenseDonutChart } from "@/components/admin/salon/expense-donut-chart";
import { OVERVIEW_CHART_REVENUE, OVERVIEW_EXPENSE_BREAKDOWN } from "@/lib/salon-crm/seed";
import type { SalonBookingRecord, SalonContactRecord, SalonSaleRecord } from "@/lib/salon-crm/types";

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function SalonOverviewBoard({
  bookings,
  contacts,
  sales,
  newContacts,
}: {
  bookings: SalonBookingRecord[];
  contacts: SalonContactRecord[];
  sales: SalonSaleRecord[];
  websiteBookings: number;
  newContacts: number;
}) {
  const liveQuoteCents = bookings
    .filter((b) => b.source === "website")
    .reduce((sum, b) => sum + b.quoteCents, 0);
  const revenueCents = 4_872_000 + liveQuoteCents;
  const expensesCents = 1_643_000;
  const netCents = revenueCents - expensesCents;
  const orderCount = 307 + sales.length;

  const kpis = [
    {
      label: "Revenue",
      value: formatMoney(revenueCents),
      delta: "+14.2%",
      icon: CircleDollarSign,
      tone: "mint",
    },
    {
      label: "Expenses",
      value: formatMoney(expensesCents),
      delta: "+6.8%",
      icon: Wallet,
      tone: "rose",
    },
    {
      label: "Net income",
      value: formatMoney(netCents),
      delta: "+18.6%",
      icon: TrendingUp,
      tone: "lavender",
    },
    {
      label: "Orders",
      value: String(orderCount),
      delta: "+12.9%",
      icon: ShoppingBag,
      tone: "sand",
    },
  ] as const;

  return (
    <div className="salon-admin">
      <p className="salon-admin__subline">
        {demoBusiness.name} — Jackson Heights, NY
      </p>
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
              <p className="salon-admin-kpi__delta">{card.delta} vs prior 30 days</p>
            </div>
          );
        })}
      </div>

      <div className="salon-admin-charts">
        <section className="salon-admin-panel">
          <PanelHead title="Revenue trend" meta="Last 30 days" />
          <RevenueChart data={OVERVIEW_CHART_REVENUE} />
        </section>
        <section className="salon-admin-panel">
          <PanelHead title="Expense breakdown" meta="Payroll · inventory · rent" />
          <ExpenseDonutChart data={OVERVIEW_EXPENSE_BREAKDOWN} />
        </section>
      </div>

      <div className="salon-admin-lists">
        <section className="salon-admin-panel">
          <div className="salon-admin-panel__head">
            <h2 className="salon-admin-panel__title">Recent orders</h2>
            <Link href="/admin/bookings" className="salon-admin-link">
              Fulfill orders <ArrowUpRight size={14} />
            </Link>
          </div>
          <table className="salon-admin-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Status</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {sales.slice(0, 5).map((row) => (
                <tr key={row.id}>
                  <td>{row.label.split("·")[0]?.trim() ?? row.label}</td>
                  <td>
                    <span className="salon-admin-avatar">{initials(row.label)}</span>
                    Demo customer
                  </td>
                  <td>Preparing</td>
                  <td>{formatMoney(row.amountCents)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="salon-admin-panel">
          <div className="salon-admin-panel__head">
            <h2 className="salon-admin-panel__title">Recent sales</h2>
            <Link href="/admin/orders" className="salon-admin-link">
              View all <ArrowUpRight size={14} />
            </Link>
          </div>
          <table className="salon-admin-table">
            <thead>
              <tr>
                <th>Item / service</th>
                <th>Amount</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {sales.map((row) => (
                <tr key={row.id}>
                  <td>{row.label}</td>
                  <td>{formatMoney(row.amountCents)}</td>
                  <td>{row.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="salon-admin-panel__foot">
            <Link href="/admin/contacts" className="salon-admin-link">
              {newContacts} new contact message{newContacts === 1 ? "" : "s"} — open inbox
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

function PanelHead({ title, meta }: { title: string; meta: string }) {
  return (
    <div className="salon-admin-panel__head">
      <h2 className="salon-admin-panel__title">{title}</h2>
      <span className="salon-admin-panel__meta">{meta}</span>
    </div>
  );
}