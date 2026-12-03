import { describe, expect, it } from "vitest";
import {
  DEFAULT_NOTIFICATION_TEMPLATE,
  formatThankYouMessage,
} from "@/lib/notifications/template";
import { indianPhoneSchema, normalizeIndianMobile } from "@/lib/validation/common";

describe("Customer SMS & WhatsApp Notifications", () => {
  it("normalizes valid Indian mobile numbers to +91 format", () => {
    expect(normalizeIndianMobile("9876543210")).toBe("+919876543210");
    expect(normalizeIndianMobile("+91 98765-43210")).toBe("+919876543210");
    expect(normalizeIndianMobile("919876543210")).toBe("+919876543210");
    expect(normalizeIndianMobile("1234567890")).toBeNull();
    expect(normalizeIndianMobile("98765")).toBeNull();
  });

  it("validates Indian mobile numbers with indianPhoneSchema", () => {
    expect(indianPhoneSchema.parse("9876543210")).toBe("+919876543210");
    expect(indianPhoneSchema.parse("+919876543210")).toBe("+919876543210");
    expect(() => indianPhoneSchema.parse("5123456789")).toThrow();
  });

  it("formats the default thank-you message with dynamic hotel, order, amount, and date", () => {
    const msg = formatThankYouMessage(null, {
      hotelName: "Shri Hotel",
      orderId: "ORD-2026-0042",
      amount: "640.00",
      date: "03 Dec 2026, 02:30 PM",
    });

    expect(msg).toContain("Thank You for Visiting Shri Hotel!");
    expect(msg).toContain("Order ID: ORD-2026-0042");
    expect(msg).toContain("Total Amount: ₹640.00");
    expect(msg).toContain("Payment Status: Paid");
    expect(msg).toContain("Date: 03 Dec 2026, 02:30 PM");
    expect(msg).toContain("Team Shri Hotel");
    expect(msg).not.toContain("[HOTEL NAME]");
    expect(msg).not.toContain("[ORDER ID]");
  });

  it("supports custom template overrides", () => {
    const custom = "Hi from [HOTEL NAME]! Bill [ORDER ID] ₹[AMOUNT] paid on [DATE].";
    const msg = formatThankYouMessage(custom, {
      hotelName: "Restivo Grand",
      orderId: "ORD-99",
      amount: "1200.00",
      date: "03 Dec 2026",
    });

    expect(msg).toBe("Hi from Restivo Grand! Bill ORD-99 ₹1200.00 paid on 03 Dec 2026.");
    expect(DEFAULT_NOTIFICATION_TEMPLATE).toContain("[HOTEL NAME]");
  });
});
