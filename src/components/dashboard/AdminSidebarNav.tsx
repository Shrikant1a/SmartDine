"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BellRing,
  ChefHat,
  ClipboardList,
  FolderTree,
  LayoutDashboard,
  MessageSquareHeart,
  QrCode,
  Settings,
  UserCheck,
  Users,
  Utensils,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAdminLanguage } from "@/hooks/useLanguage";
import type { StaffRole } from "@/constants/roles";

export function AdminSidebarNav({
  role,
  orientation = "vertical",
}: {
  role: StaffRole;
  orientation?: "vertical" | "horizontal";
}) {
  const pathname = usePathname();
  const { t } = useAdminLanguage();

  const navItems = [
    { href: "/admin", label: t.overview, icon: LayoutDashboard, ownerOnly: false },
    { href: "/admin/orders", label: t.orders, icon: ClipboardList, ownerOnly: false },
    { href: "/admin/kitchen", label: t.kitchenDisplay, icon: ChefHat, ownerOnly: false },
    { href: "/admin/waiter", label: t.waiterPortal, icon: BellRing, ownerOnly: false },
    { href: "/admin/menu", label: t.menuItems, icon: Utensils, ownerOnly: false },
    { href: "/admin/categories", label: t.categories, icon: FolderTree, ownerOnly: false },
    { href: "/admin/tables", label: t.tablesQr, icon: QrCode, ownerOnly: false },
    { href: "/admin/customers", label: t.customers, icon: UserCheck, ownerOnly: false },
    { href: "/admin/staff", label: t.staff, icon: Users, ownerOnly: false },
    { href: "/admin/reports", label: t.reports, icon: BarChart3, ownerOnly: false },
    { href: "/admin/feedback", label: t.feedback, icon: MessageSquareHeart, ownerOnly: false },
    { href: "/admin/settings", label: t.settings, icon: Settings, ownerOnly: true },
  ];

  const visibleItems = navItems.filter(
    (item) => !item.ownerOnly || role === "owner",
  );

  if (orientation === "horizontal") {
    return (
      <nav className="flex gap-1.5 overflow-x-auto px-4 py-2">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                active
                  ? "bg-amber-600 text-white"
                  : "bg-muted text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <nav className="space-y-1">
      {visibleItems.map((item) => {
        const Icon = item.icon;
        const active =
          item.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-amber-600/10 text-amber-800 dark:text-amber-300"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
