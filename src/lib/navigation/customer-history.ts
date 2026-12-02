import type { CustomerTab } from "@/components/customer/CustomerBottomNav";

const VALID_TABS = new Set<CustomerTab>([
  "menu",
  "cart",
  "track",
  "bill",
  "service",
]);

export interface CustomerNavState {
  tab: CustomerTab;
  dishId: string | null;
}

export function parseTabFromSearch(search: string): CustomerTab {
  try {
    const params = new URLSearchParams(search);
    const raw = params.get("tab") as CustomerTab | null;
    if (raw && VALID_TABS.has(raw)) return raw;
  } catch {
    // ignore malformed search string
  }
  return "menu";
}

export function buildTabUrl(currentHref: string, tab: CustomerTab): string {
  try {
    const url = new URL(currentHref, "http://localhost");
    if (tab === "menu") {
      url.searchParams.delete("tab");
    } else {
      url.searchParams.set("tab", tab);
    }
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return currentHref;
  }
}

export function extractCustomerNavState(
  historyState: unknown,
): CustomerNavState | null {
  if (!historyState || typeof historyState !== "object") return null;
  const raw = (historyState as { __restivoNav?: unknown }).__restivoNav;
  if (!raw || typeof raw !== "object") return null;
  const candidate = raw as { tab?: unknown; dishId?: unknown };
  const tab =
    typeof candidate.tab === "string" &&
    VALID_TABS.has(candidate.tab as CustomerTab)
      ? (candidate.tab as CustomerTab)
      : "menu";
  const dishId =
    typeof candidate.dishId === "string" ? candidate.dishId : null;
  return { tab, dishId };
}
