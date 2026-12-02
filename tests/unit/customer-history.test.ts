import { describe, expect, it } from "vitest";
import {
  buildTabUrl,
  extractCustomerNavState,
  parseTabFromSearch,
} from "@/lib/navigation/customer-history";

describe("Customer Mobile Back & History Navigation Helpers", () => {
  it("parses valid tabs from URL search params and defaults safely to menu", () => {
    expect(parseTabFromSearch("")).toBe("menu");
    expect(parseTabFromSearch("?tab=cart")).toBe("cart");
    expect(parseTabFromSearch("?tab=track")).toBe("track");
    expect(parseTabFromSearch("?tab=bill")).toBe("bill");
    expect(parseTabFromSearch("?tab=service")).toBe("service");
    expect(parseTabFromSearch("?tab=unknown")).toBe("menu");
  });

  it("preserves QR token pathname while updating tab query parameter", () => {
    const base = "https://restivo.app/menu/abc123token";
    expect(buildTabUrl(base, "cart")).toBe("/menu/abc123token?tab=cart");
    expect(buildTabUrl("https://restivo.app/menu/abc123token?tab=cart", "bill")).toBe(
      "/menu/abc123token?tab=bill",
    );
    expect(buildTabUrl("https://restivo.app/menu/abc123token?tab=bill", "menu")).toBe(
      "/menu/abc123token",
    );
  });

  it("extracts structured __restivoNav state for tabs and dish modal", () => {
    expect(extractCustomerNavState(null)).toBeNull();
    expect(extractCustomerNavState({})).toBeNull();
    expect(
      extractCustomerNavState({
        __restivoNav: { tab: "menu", dishId: "dish-123" },
      }),
    ).toEqual({ tab: "menu", dishId: "dish-123" });
    expect(
      extractCustomerNavState({
        __restivoNav: { tab: "cart", dishId: null },
      }),
    ).toEqual({ tab: "cart", dishId: null });
  });
});
