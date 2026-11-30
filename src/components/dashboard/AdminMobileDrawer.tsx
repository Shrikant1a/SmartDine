"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import {
  BarChart3,
  Bell,
  BellOff,
  BellRing,
  ChefHat,
  ClipboardList,
  FolderTree,
  Globe,
  LayoutDashboard,
  Menu,
  MessageSquareHeart,
  Moon,
  QrCode,
  Settings,
  Sun,
  UserCheck,
  Users,
  Utensils,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { RestivoLogo } from "@/components/shared/RestivoLogo";
import { RoleBadge } from "@/components/shared/RoleBadge";
import { StaffSignOutButton } from "@/components/shared/StaffSignOutButton";
import { useAdminLanguage, useLanguage } from "@/hooks/useLanguage";
import { useStaffAlertSound } from "@/hooks/useStaffAlertSound";
import type { StaffRole } from "@/constants/roles";

const emptySubscribe = () => () => {};

interface AdminMobileDrawerProps {
  role: StaffRole;
  staffName: string;
  email: string;
}

export function AdminMobileDrawer({
  role,
  staffName,
  email,
}: AdminMobileDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const isMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const pathname = usePathname();
  const [prevPathname, setPrevPathname] = useState(pathname);
  const { resolvedTheme, setTheme } = useTheme();
  const { lang, setLang } = useLanguage();
  const { t } = useAdminLanguage();
  const { soundEnabled, toggleSound } = useStaffAlertSound();

  // Close drawer if pathname changes during navigation
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setIsOpen(false);
  }

  // Handle Escape key to close drawer
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  // Lock background scroll when drawer is open
  useEffect(() => {
    if (isOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [isOpen]);

  // Exactly 12 Admin Navigation items in requested order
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

  const visibleNavItems = navItems.filter(
    (item) => !item.ownerOnly || role === "owner"
  );

  return (
    <>
      {/* Mobile Hamburger Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Open admin navigation menu"
        aria-expanded={isOpen}
        aria-controls="admin-mobile-drawer"
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-muted focus:outline-none focus:ring-2 focus:ring-amber-500/50"
      >
        <Menu className="h-5 w-5" />
      </button>

      {isMounted &&
        createPortal(
          <>
            {/* Backdrop Overlay */}
            <div
              className={cn(
                "fixed inset-0 z-40 bg-black/60 backdrop-blur-xs transition-opacity duration-300 md:hidden",
                isOpen ? "opacity-100" : "pointer-events-none opacity-0"
              )}
              onClick={() => setIsOpen(false)}
              aria-hidden="true"
            />

            {/* Slide-in Left Drawer */}
            <aside
              id="admin-mobile-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Restivo Admin Mobile Navigation"
              className={cn(
                "fixed inset-y-0 left-0 z-50 flex h-[100dvh] w-[280px] max-w-[85vw] flex-col border-r border-border bg-card text-card-foreground shadow-2xl transition-transform duration-300 ease-in-out md:hidden",
                isOpen ? "translate-x-0" : "-translate-x-full"
              )}
            >
        {/* Drawer Header */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-border px-4">
          <Link
            href="/admin"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-2"
          >
            <RestivoLogo size="sm" showWordmark={true} />
            <span className="rounded bg-teal-500/10 px-1.5 py-0.5 text-[10px] font-bold text-teal-700 dark:text-teal-400">
              Admin
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Close navigation drawer"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Drawer Content */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {/* SECTION 1: NAVIGATION */}
          <div>
            <div className="px-2 pb-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Navigation
            </div>
            <nav className="space-y-1">
              {visibleNavItems.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all",
                      active
                        ? "border-l-4 border-amber-600 bg-amber-600/10 text-amber-800 dark:text-amber-300 font-semibold shadow-2xs"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-4 w-4 shrink-0",
                        active ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground"
                      )}
                    />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="h-px bg-border" />

          {/* SECTION 2: PREFERENCES */}
          <div className="space-y-3">
            <div className="px-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Preferences
            </div>

            {/* A. Language Selection */}
            <div className="rounded-lg border border-border/80 bg-muted/30 p-2.5">
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                  <Globe className="h-3.5 w-3.5 text-muted-foreground" />
                  <span>Language</span>
                </div>
                <span className="text-[10px] font-semibold text-muted-foreground uppercase">
                  {lang === "en" ? "EN" : "MR"}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1 rounded-md border border-amber-500/25 bg-card p-1">
                <button
                  type="button"
                  onClick={() => setLang("en")}
                  className={cn(
                    "flex items-center justify-center rounded py-1.5 text-xs font-semibold transition-all",
                    lang === "en"
                      ? "bg-amber-600 text-white shadow-2xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  English (EN)
                </button>
                <button
                  type="button"
                  onClick={() => setLang("mr")}
                  className={cn(
                    "flex items-center justify-center rounded py-1.5 text-xs font-semibold transition-all",
                    lang === "mr"
                      ? "bg-amber-600 text-white shadow-2xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  मराठी (MR)
                </button>
              </div>
            </div>

            {/* B. Appearance Mode */}
            <div className="rounded-lg border border-border/80 bg-muted/30 p-2.5">
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                  {resolvedTheme === "dark" ? (
                    <Moon className="h-3.5 w-3.5 text-amber-400" />
                  ) : (
                    <Sun className="h-3.5 w-3.5 text-amber-600" />
                  )}
                  <span>Appearance</span>
                </div>
                <span className="text-[10px] font-semibold text-muted-foreground capitalize">
                  {resolvedTheme === "dark" ? "Dark" : "Light"}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1 rounded-md border border-amber-500/25 bg-card p-1">
                <button
                  type="button"
                  onClick={() => setTheme("light")}
                  className={cn(
                    "flex items-center justify-center gap-1.5 rounded py-1.5 text-xs font-semibold transition-all",
                    resolvedTheme !== "dark"
                      ? "bg-amber-600 text-white shadow-2xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Sun className="h-3.5 w-3.5" />
                  Light
                </button>
                <button
                  type="button"
                  onClick={() => setTheme("dark")}
                  className={cn(
                    "flex items-center justify-center gap-1.5 rounded py-1.5 text-xs font-semibold transition-all",
                    resolvedTheme === "dark"
                      ? "bg-amber-600 text-white shadow-2xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Moon className="h-3.5 w-3.5" />
                  Dark
                </button>
              </div>
            </div>

            {/* C. Alert Sound */}
            <div className="rounded-lg border border-border/80 bg-muted/30 p-2.5">
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                  {soundEnabled ? (
                    <Bell className="h-3.5 w-3.5 text-amber-600 animate-pulse" />
                  ) : (
                    <BellOff className="h-3.5 w-3.5 text-muted-foreground" />
                  )}
                  <span>Alert Sound</span>
                </div>
                <span
                  className={cn(
                    "text-[10px] font-bold uppercase",
                    soundEnabled
                      ? "text-amber-700 dark:text-amber-400"
                      : "text-muted-foreground"
                  )}
                >
                  {soundEnabled ? "Active" : "Muted"}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1 rounded-md border border-amber-500/25 bg-card p-1">
                <button
                  type="button"
                  onClick={() => {
                    if (!soundEnabled) toggleSound();
                  }}
                  className={cn(
                    "flex items-center justify-center rounded py-1.5 text-xs font-semibold transition-all",
                    soundEnabled
                      ? "bg-amber-600 text-white shadow-2xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  ON
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (soundEnabled) toggleSound();
                  }}
                  className={cn(
                    "flex items-center justify-center rounded py-1.5 text-xs font-semibold transition-all",
                    !soundEnabled
                      ? "bg-slate-700 text-white dark:bg-slate-600 shadow-2xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  OFF
                </button>
              </div>
            </div>
          </div>

          <div className="h-px bg-border" />

          {/* SECTION 3: ACCOUNT */}
          <div className="space-y-3">
            <div className="px-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Account
            </div>

            {/* User Profile Card */}
            <div className="flex items-center justify-between gap-2 rounded-lg border border-border/80 bg-muted/30 p-2.5">
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-foreground">
                  {staffName}
                </p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {email}
                </p>
              </div>
              <RoleBadge role={role} />
            </div>

            {/* Sign Out Button */}
            <StaffSignOutButton
              fullWidth
              onSignedOut={() => setIsOpen(false)}
            />
          </div>
        </div>
      </aside>
          </>,
          document.body
        )}
    </>
  );
}
