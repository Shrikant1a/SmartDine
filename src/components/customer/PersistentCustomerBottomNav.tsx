"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  CustomerBottomNav,
  type CustomerTab,
} from "@/components/customer/CustomerBottomNav";
import { useLanguage } from "@/hooks/useLanguage";
import { useCartStore } from "@/hooks/useCartStore";
import {
  buildTabUrl,
  extractCustomerNavState,
  parseTabFromSearch,
} from "@/lib/navigation/customer-history";

export function PersistentCustomerBottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { lang } = useLanguage();
  const menuPath = useCartStore((s) => s.menuPath);

  const isMenuRoute =
    pathname === "/menu" || pathname.startsWith("/menu/");

  const [menuTab, setMenuTab] = useState<CustomerTab>("menu");

  useEffect(() => {
    if (typeof window === "undefined" || !isMenuRoute) return;

    const syncFromLocation = () => {
      const nav = extractCustomerNavState(window.history.state);
      setMenuTab(nav?.tab ?? parseTabFromSearch(window.location.search));
    };

    const timer = setTimeout(syncFromLocation, 0);

    const handleSync = (e: Event) => {
      if (e instanceof CustomEvent && typeof e.detail === "string") {
        setMenuTab(e.detail as CustomerTab);
      }
    };

    window.addEventListener("popstate", syncFromLocation);
    window.addEventListener("restivo-customer-tab-sync", handleSync);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("popstate", syncFromLocation);
      window.removeEventListener("restivo-customer-tab-sync", handleSync);
    };
  }, [isMenuRoute]);

  const activeTab: CustomerTab = isMenuRoute
    ? menuTab
    : pathname.startsWith("/cart") || pathname.startsWith("/checkout")
      ? "cart"
      : pathname.startsWith("/order/")
        ? "track"
        : "menu";

  const handleTabChange = useCallback(
    (tab: CustomerTab) => {
      if (isMenuRoute) {
        setMenuTab(tab);
        window.dispatchEvent(
          new CustomEvent("restivo-customer-tab-select", { detail: tab }),
        );
        return;
      }

      const targetBase = menuPath || "/menu";
      router.push(buildTabUrl(targetBase, tab));
    },
    [isMenuRoute, menuPath, router],
  );

  return (
    <CustomerBottomNav
      activeTab={activeTab}
      onTabChange={handleTabChange}
      lang={lang}
    />
  );
}
