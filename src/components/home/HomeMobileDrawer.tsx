"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useTheme } from "next-themes";
import {
  ChefHat,
  ClipboardCheck,
  Globe,
  Home,
  Layers,
  LayoutDashboard,
  LogIn,
  Menu,
  Moon,
  QrCode,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { RestivoLogo } from "@/components/shared/RestivoLogo";
import { useLanguage } from "@/hooks/useLanguage";

const emptySubscribe = () => () => {};

interface HomeMobileDrawerProps {
  hotelName: string;
}

export function HomeMobileDrawer({ hotelName }: HomeMobileDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const isMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const { resolvedTheme, setTheme } = useTheme();
  const { lang, setLang } = useLanguage();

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

  const sectionLinks = [
    {
      href: "#",
      label: lang === "mr" ? "मुख्यपृष्ठ" : "Home",
      icon: Home,
      isAnchor: true,
    },
    {
      href: "#portals",
      label: lang === "mr" ? "थेट पोर्टल्स" : "Live Portals",
      icon: Sparkles,
      isAnchor: true,
    },
    {
      href: "#capabilities",
      label: lang === "mr" ? "वैशिष्ट्ये" : "Capabilities",
      icon: Layers,
      isAnchor: true,
    },
  ];

  const portalLinks = [
    {
      href: "/menu",
      label: lang === "mr" ? "ग्राहक QR मेनू" : "Customer QR App",
      icon: QrCode,
    },
    {
      href: "/kitchen",
      label: lang === "mr" ? "किचन डिस्प्ले (KDS)" : "Kitchen Display",
      icon: ChefHat,
    },
    {
      href: "/waiter",
      label: lang === "mr" ? "वेटर सेवा" : "Waiter Service",
      icon: ClipboardCheck,
    },
    {
      href: "/admin",
      label: lang === "mr" ? "मालक / ॲडमिन" : "Owner Admin",
      icon: LayoutDashboard,
    },
  ];

  return (
    <>
      {/* Mobile Hamburger Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Open navigation menu"
        aria-expanded={isOpen}
        aria-controls="home-mobile-drawer"
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-muted focus:outline-none focus:ring-2 focus:ring-teal-500/50 md:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Portal drawer to document.body so parent header backdrop-blur never clips fixed positioning */}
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
              id="home-mobile-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Restivo Navigation Drawer"
              className={cn(
                "fixed inset-y-0 left-0 z-50 flex h-[100dvh] w-[280px] max-w-[85vw] flex-col border-r border-border bg-card text-card-foreground shadow-2xl transition-transform duration-300 ease-in-out md:hidden",
                isOpen ? "translate-x-0" : "-translate-x-full"
              )}
            >
        {/* Drawer Header */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-border px-4">
          <Link
            href="/"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-2 min-w-0"
          >
            <RestivoLogo size="sm" showWordmark={true} />
          </Link>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Close navigation drawer"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus:outline-none focus:ring-2 focus:ring-teal-500/50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Drawer Content */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {/* Hotel Badge */}
          <div className="rounded-lg border border-teal-500/25 bg-teal-500/10 px-3 py-2">
            <p className="text-[10px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">
              {lang === "mr" ? "रेस्टॉरंट" : "Restaurant"}
            </p>
            <p className="truncate text-sm font-bold text-foreground">
              {hotelName}
            </p>
          </div>

          {/* SECTION 1: NAVIGATION */}
          <div>
            <div className="px-2 pb-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              {lang === "mr" ? "नेव्हिगेशन" : "Navigation"}
            </div>
            <nav className="space-y-1">
              {sectionLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    <Icon className="h-4 w-4 shrink-0 text-teal-600" />
                    <span className="truncate">{item.label}</span>
                  </a>
                );
              })}

              {portalLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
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
              {lang === "mr" ? "प्राधान्ये" : "Preferences"}
            </div>

            {/* A. Language Selection */}
            <div className="rounded-lg border border-border/80 bg-muted/30 p-2.5">
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                  <Globe className="h-3.5 w-3.5 text-muted-foreground" />
                  <span>{lang === "mr" ? "भाषा" : "Language"}</span>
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
                  <span>{lang === "mr" ? "थीम मोड" : "Appearance"}</span>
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
          </div>

          <div className="h-px bg-border" />

          {/* SECTION 3: ACCOUNT / PORTAL ACCESS */}
          <div className="space-y-3">
            <div className="px-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              {lang === "mr" ? "स्टाफ प्रवेश" : "Portal Access"}
            </div>
            <Link
              href="/login?redirect=/admin"
              onClick={() => setIsOpen(false)}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-teal-600 px-3 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-teal-700"
            >
              <LogIn className="h-4 w-4" />
              <span>
                {lang === "mr" ? "ॲडमिन / मालक लॉगिन" : "Admin / Owner Sign In"}
              </span>
            </Link>
          </div>
        </div>
      </aside>
          </>,
          document.body
        )}
    </>
  );
}
