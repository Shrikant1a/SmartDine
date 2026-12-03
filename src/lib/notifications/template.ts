export const DEFAULT_NOTIFICATION_TEMPLATE = `🙏 Thank You for Visiting [HOTEL NAME]!

Dear Customer,

We hope you enjoyed your meal with us!

Bill Details:
- Order ID: [ORDER ID]
- Total Amount: ₹[AMOUNT]
- Payment Status: Paid
- Date: [DATE]

Thank you for choosing [HOTEL NAME]. We look forward to serving you again!

❤️ Team [HOTEL NAME]`;

export interface ThankYouMessageVariables {
  hotelName: string;
  orderId: string;
  amount: string;
  date: string;
}

export function formatThankYouMessage(
  template: string | null | undefined,
  vars: ThankYouMessageVariables,
): string {
  const source = template?.trim() ? template : DEFAULT_NOTIFICATION_TEMPLATE;
  return source
    .replaceAll("[HOTEL NAME]", vars.hotelName)
    .replaceAll("[ORDER ID]", vars.orderId)
    .replaceAll("[AMOUNT]", vars.amount)
    .replaceAll("[DATE]", vars.date);
}

export function formatNotificationDate(isoDate?: string | null): string {
  const date = isoDate ? new Date(isoDate) : new Date();
  if (Number.isNaN(date.getTime())) {
    return new Date().toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  }
  return date.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}
