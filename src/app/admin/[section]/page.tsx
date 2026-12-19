import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/permissions/require-admin";
import { AdminAddNewButton } from "@/components/admin/admin-add-new-button";
import { events } from "@/config/demo-data";
import { demoBusiness } from "@/config/business";
import { AdminHeader } from "@/components/admin/admin-header";
import { MenuDashboard } from "@/components/admin/menu-dashboard";
import type { AdminOrder } from "@/components/admin/orders-manager";
import { RevenueChart } from "@/components/admin/revenue-chart";
import { MediaManager } from "@/components/admin/media-manager";
import { BoutiqueOrdersFulfillmentBoard } from "@/components/admin/boutique-orders-fulfillment-board";
import { fulfillmentOrdersForAdmin } from "@/lib/boutique-admin/merge-orders";
import { SalonClientsBoard } from "@/components/admin/salon/salon-clients-board";
import { SalonContactsInbox } from "@/components/admin/salon/salon-contacts-inbox";
import { catalogService } from "@/services/catalog/catalog-service";
import { getFeaturedSlugs } from "@/lib/catalog/catalog-store";
import { listSalonBookings, listSalonContacts } from "@/lib/salon-crm/demo-store";
import { OVERVIEW_CHART_REVENUE } from "@/lib/salon-crm/seed";

const titles = {
  orders: "Orders & shipping",
  bookings: "Orders & shipping",
  menu: "Products and pricing",
  categories: "Categories",
  customers: "Clients",
  contacts: "Contact inbox",
  events: "Events",
  locations: "Locations",
  discounts: "Discounts",
  media: "Media Library",
  analytics: "Analytics",
  catering: "Catering inquiries",
};

export default async function AdminSection({ params }: PageProps<"/admin/[section]">) {
  const { section } = await params;
  if (!(section in titles)) notFound();
  const access = await requireAdmin();
  if (!access) notFound();

  const catalogProducts = await catalogService.listProducts();
  const catalogCategories = await catalogService.listCategories();
  const featuredSlugs = await getFeaturedSlugs();
  const salonBookings = await listSalonBookings();
  const salonContacts = await listSalonContacts();

  let orders: AdminOrder[] = [];
  let media: {
    id: string;
    path: string;
    original_name: string;
    size_bytes: number;
    alt_text: string;
    url?: string;
  }[] = [];

  if (access.client) {
    if (section === "media") {
      const { data } = await access.client
        .from("media_assets")
        .select("id,path,original_name,size_bytes,alt_text")
        .eq("business_id", demoBusiness.id)
        .order("created_at", { ascending: false });
      media = await Promise.all(
        (data ?? []).map(async (asset) => {
          const { data: signed } = await access.client!.storage
            .from("business-media")
            .createSignedUrl(asset.path, 300);
          return { ...asset, url: signed?.signedUrl };
        }),
      );
    }
    if (section === "orders") {
      const { data } = await access.client
        .from("orders")
        .select(
          "id,order_number,customer_name,customer_email,total_cents,payment_status,fulfillment_status,fulfillment_method,created_at",
        )
        .eq("business_id", demoBusiness.id)
        .order("created_at", { ascending: false })
        .limit(100);
      orders = data ?? [];
    }
  }

  const fulfillmentOrders = fulfillmentOrdersForAdmin(orders.length ? orders : null);

  return (
    <>
      <AdminHeader eyebrow="Boutique admin" title={titles[section as keyof typeof titles]}>
        {["menu", "categories", "events", "locations", "discounts"].includes(section) && (
          <AdminAddNewButton section={section} />
        )}
      </AdminHeader>

      {section === "orders" && <BoutiqueOrdersFulfillmentBoard orders={fulfillmentOrders} />}
      {section === "menu" && (
        <Suspense fallback={null}>
          <MenuDashboard
            products={catalogProducts}
            categories={catalogCategories}
            featuredSlugs={featuredSlugs}
          />
        </Suspense>
      )}
      {section === "bookings" && <BoutiqueOrdersFulfillmentBoard orders={fulfillmentOrders} />}
      {section === "contacts" && <SalonContactsInbox contacts={salonContacts} />}
      {section === "customers" && (
        <SalonClientsBoard bookings={salonBookings} contacts={salonContacts} />
      )}
      {section === "analytics" && (
        <div className="salon-admin-panel p-6">
          <h2 className="mb-5 font-serif text-2xl">Revenue trend</h2>
          <RevenueChart data={OVERVIEW_CHART_REVENUE} />
          <p className="mt-4 text-xs text-[#8B8177]">
            Demo salon analytics. Connect Supabase for live sales from checkout.
          </p>
        </div>
      )}
      {section === "events" && (
        <ResourceTable
          rows={events.map((e) => ({ ...e, status: "published" }))}
          columns={["name", "date", "time", "location", "status"]}
        />
      )}
      {section === "categories" && (
        <Suspense fallback={null}>
          <MenuDashboard
            products={catalogProducts}
            categories={catalogCategories}
            featuredSlugs={featuredSlugs}
            defaultTab="categories"
          />
        </Suspense>
      )}
      {section === "locations" && (
        <ResourceTable
          rows={[
            {
              name: demoBusiness.name,
              address: demoBusiness.contact.address,
              timezone: demoBusiness.timezone,
              status: "active",
            },
          ]}
          columns={["name", "address", "timezone", "status"]}
        />
      )}
      {section === "discounts" && (
        <ResourceTable
          rows={[{ code: "WELCOME10", kind: "Percentage", value: "10%", redemptions: 0, status: "active" }]}
          columns={["code", "kind", "value", "redemptions", "status"]}
        />
      )}
      {section === "media" && <MediaManager assets={media} demo={access.demo} />}
      {section === "catering" && (
        <EmptyOrDemo
          demo={access.demo}
          title="No new catering inquiries"
          copy="Inquiries submitted through the website appear here."
        />
      )}
    </>
  );
}

function ResourceTable({
  rows,
  columns,
  empty = "No records found.",
}: {
  rows: Record<string, unknown>[];
  columns: string[];
  empty?: string;
}) {
  return (
    <div className="overflow-x-auto border bg-white">
      <table className="w-full min-w-[650px] text-left text-xs">
        <thead className="bg-[#FAF9F6]">
          <tr>
            {columns.map((c) => (
              <th key={c} className="p-4 font-medium capitalize">
                {c.replaceAll("_", " ")}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index} className="border-t">
              {columns.map((c) => (
                <td key={c} className="p-4">
                  {String(row[c] ?? "—")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <p className="p-10 text-center text-sm text-[#8B8177]">{empty}</p>}
    </div>
  );
}

function EmptyOrDemo({ title, copy }: { title: string; copy: string; demo: boolean }) {
  return (
    <div className="border bg-white p-12 text-center">
      <h2 className="font-serif text-2xl">{title}</h2>
      <p className="mx-auto mt-3 max-w-md text-xs leading-5 text-[#8B8177]">{copy}</p>
    </div>
  );
}