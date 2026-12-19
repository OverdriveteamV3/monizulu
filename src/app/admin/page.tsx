import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Bell } from "lucide-react";
import { requireAdmin } from "@/lib/permissions/require-admin";
import { AdminHeader } from "@/components/admin/admin-header";
import { SalonOverviewBoard } from "@/components/admin/salon/salon-overview-board";
import {
  listRecentSales,
  listSalonBookings,
  listSalonContacts,
} from "@/lib/salon-crm/demo-store";

export default async function AdminOverview() {
  const access = await requireAdmin();
  if (!access) notFound();

  const bookings = await listSalonBookings();
  const contacts = await listSalonContacts();
  const sales = await listRecentSales(bookings);
  const websiteBookings = bookings.filter((b) => b.source === "website").length;
  const newContacts = contacts.filter((c) => c.source === "website" && c.status === "new").length;

  return (
    <>
      <AdminHeader eyebrow="Boutique admin" title="Business overview">
        <div className="flex items-center gap-3">
          <span className="hidden rounded-full border border-border bg-background px-3 py-1.5 text-[10px] uppercase tracking-wider text-muted-foreground sm:inline">
            Last 30 days
          </span>
          <span className="relative inline-flex min-h-10 min-w-10 items-center justify-center rounded-full border border-border bg-background text-foreground">
            <Bell size={16} strokeWidth={1.6} />
            {websiteBookings + newContacts > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-bold text-white">
                {websiteBookings + newContacts}
              </span>
            )}
          </span>
          <Link href="/" className="text-xs underline">
            View storefront <ArrowUpRight className="inline" size={13} />
          </Link>
        </div>
      </AdminHeader>
      <SalonOverviewBoard
        bookings={bookings}
        contacts={contacts}
        sales={sales}
        websiteBookings={websiteBookings}
        newContacts={newContacts}
      />
    </>
  );
}