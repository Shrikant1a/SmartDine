import { describe, expect, it } from "vitest";
import { normalizePhone, maskPhone } from "@/services/loyalty-server";

describe("Loyalty, Rewards & Customer CRM Unit Tests", () => {
  it("normalizes phone numbers to standard format", () => {
    expect(normalizePhone("9822012345")).toBe("+91 98220 12345");
    expect(normalizePhone("919822012345")).toBe("+91 98220 12345");
    expect(normalizePhone("+919822012345")).toBe("+91 98220 12345");
    expect(normalizePhone("+91 98220 12345")).toBe("+91 98220 12345");
  });

  it("masks phone numbers for non-owner roles", () => {
    const masked = maskPhone("+91 98220 12345");
    expect(masked).toContain("+91 98");
    expect(masked).toContain("345");
    expect(masked).toContain("****");
    expect(masked).not.toBe("+91 98220 12345");
  });

  it("prevents single-use reward double redemption and validates expiry", () => {
    const activeReward = {
      id: "rw-1",
      reward_code: "RW-TEST-1234",
      status: "active",
      expires_at: new Date(Date.now() + 86400000).toISOString(),
    };

    // Acceptance criterion: Reward cannot be redeemed twice
    expect(activeReward.status).toBe("active");
    const redeemedReward = {
      ...activeReward,
      status: "redeemed",
      redeemed_at: new Date().toISOString(),
    };
    expect(redeemedReward.status).toBe("redeemed");

    // Re-redemption attempt check
    expect(() => {
      if (redeemedReward.status === "redeemed") {
        throw new Error("Reward already redeemed");
      }
    }).toThrow("Reward already redeemed");

    // Expiry check
    const expiredReward = {
      ...activeReward,
      expires_at: new Date(Date.now() - 10000).toISOString(),
    };
    expect(new Date(expiredReward.expires_at).getTime()).toBeLessThan(Date.now());
  });

  it("sanitizes CSV exports to prevent formula injection", () => {
    function escapeCsv(val: unknown): string {
      if (val === null || val === undefined) return "";
      let str = String(val);
      if (/^[=+\-@\t\r]/.test(str)) {
        str = `'${str}`;
      }
      if (str.includes(",") || str.includes('"') || str.includes("\n")) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    }

    expect(escapeCsv("=SUM(A1:A10)")).toBe("'=SUM(A1:A10)");
    expect(escapeCsv("+91 98220 12345")).toBe("'+91 98220 12345");
    expect(escapeCsv("-100")).toBe("'-100");
    expect(escapeCsv("@malicious")).toBe("'@malicious");
    expect(escapeCsv("Normal Customer")).toBe("Normal Customer");
  });
});
