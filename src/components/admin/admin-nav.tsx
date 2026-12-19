"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  LayoutDashboard,
  Mail,
  Menu,
  Settings,
  ShoppingBag,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";
import { LanguageToggle } from "@/components/i18n/language-toggle";
import { useI18n } from "@/components/i18n/locale-provider";

const links = [
  ["overview", "/admin", LayoutDashboard],
  ["bookings", "/admin/bookings", ShoppingBag],
  ["customers", "/admin/customers", Users],
  ["menu", "/admin/menu", BookOpen],
  ["contacts", "/admin/contacts", Mail],
  ["settings", "/admin/settings", Settings],
] as const;

export function AdminNav() {
  const pathname = usePathname();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="m-4 flex min-h-11 items-center gap-2 border border-border bg-background px-4 text-xs lg:hidden"
      >
        {open ? <X size={16} /> : <Menu size={16} />}
        {t("admin.mobileNav")}
      </button>
      <aside
        className={`admin-sidebar ${open ? "block" : "hidden"} flex min-h-screen flex-col lg:flex`}
      >
        <div className="p-6">
          <Link href="/admin" className="admin-sidebar__brand" onClick={() => setOpen(false)}>
            <Image
              src="/images/boutique/admin-sidebar-logo.png"
              alt="Moni Zuluaga Colombian Boutique"
              width={1024}
              height={512}
              priority
              unoptimized
              className="admin-sidebar__logo"
            />
          </Link>
          <LanguageToggle variant="admin" className="admin-sidebar__lang mt-4" />
        </div>
        <nav className="mt-3 flex-1 px-3">
          {links.map(([key, href, Icon]) => {
            const active =
              pathname === href || (href !== "/admin" && pathname.startsWith(`${href}/`));
            return (
            <Link
              onClick={() => setOpen(false)}
              key={href}
              href={href}
              className={`admin-sidebar__link mb-1 flex min-h-10 items-center gap-3 rounded-[var(--radius)] px-3 text-xs ${active ? "admin-sidebar__link--active" : ""}`}
            >
              <Icon size={16} strokeWidth={1.7} />
              {t(`admin.nav.${key}`)}
            </Link>
          );
          })}
          <Link
            href="/"
            onClick={() => setOpen(false)}
            className="admin-sidebar__link mb-1 flex min-h-10 items-center gap-3 rounded-[var(--radius)] px-3 text-xs font-medium"
          >
            <ArrowLeft size={16} strokeWidth={1.7} />
            {t("admin.backToSite")}
          </Link>
        </nav>
      </aside>
    </>
  );
}
