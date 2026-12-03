import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { sendWhatsAppTemplate } from "@/lib/whatsapp/client";
import { sendSmsNotification, type SmsProvider } from "@/lib/sms/client";
import {
  formatNotificationDate,
  formatThankYouMessage,
} from "@/lib/notifications/template";
import { normalizeIndianMobile } from "@/lib/validation/common";
import { computeDashboardAnalytics } from "@/services/analytics";
import { formatINR } from "@/services/pricing";
import type { Order, OrderItem } from "@/types/database";

async function dispatchAndLog(params: {
  restaurantId: string;
  orderId?: string | null;
  eventType: string;
  recipient: string;
  templateName: string;
  bodyParameters: string[];
}) {
  const admin = createSupabaseAdminClient();

  // Deduplicate order-scoped notifications (except repeatable daily reports)
  if (params.orderId) {
    const { data: existing } = await admin
      .from("notification_logs")
      .select("id")
      .eq("order_id", params.orderId)
      .eq("event_type", params.eventType)
      .eq("recipient", params.recipient)
      .in("status", ["sent", "skipped"])
      .maybeSingle();

    if (existing) return;
  }

  const result = await sendWhatsAppTemplate({
    to: params.recipient,
    templateName: params.templateName,
    bodyParameters: params.bodyParameters,
  });

  await admin.from("notification_logs").insert({
    restaurant_id: params.restaurantId,
    order_id: params.orderId ?? null,
    channel: "whatsapp",
    event_type: params.eventType,
    recipient: params.recipient,
    template_name: params.templateName,
    payload: { parameters: params.bodyParameters },
    status: result.status,
    provider_message_id: result.providerMessageId ?? null,
    error_message: result.errorMessage ?? null,
    sent_at: result.status === "sent" ? new Date().toISOString() : null,
  });
}

export async function notifyNewOrderAndStock(params: {
  restaurantId: string;
  orderId: string;
  orderNumber: string;
  tableNumber: string;
  totalAmount: number;
  menuItemIds: string[];
}) {
  const admin = createSupabaseAdminClient();
  const { data: restaurant } = await admin
    .from("restaurants")
    .select("owner_whatsapp, kitchen_whatsapp")
    .eq("id", params.restaurantId)
    .maybeSingle();

  const totalFormatted = formatINR(params.totalAmount);

  if (restaurant?.owner_whatsapp) {
    await dispatchAndLog({
      restaurantId: params.restaurantId,
      orderId: params.orderId,
      eventType: "order.new.owner",
      recipient: restaurant.owner_whatsapp,
      templateName: "smartdine_new_order",
      bodyParameters: [
        params.orderNumber,
        `Table ${params.tableNumber}`,
        totalFormatted,
      ],
    });
  }

  if (restaurant?.kitchen_whatsapp) {
    await dispatchAndLog({
      restaurantId: params.restaurantId,
      orderId: params.orderId,
      eventType: "order.new.kitchen",
      recipient: restaurant.kitchen_whatsapp,
      templateName: "smartdine_new_order",
      bodyParameters: [
        params.orderNumber,
        `Table ${params.tableNumber}`,
        totalFormatted,
      ],
    });
  }

  // Low-stock / sold-out alerts to owner
  if (restaurant?.owner_whatsapp && params.menuItemIds.length > 0) {
    const { data: lowStockItems } = await admin
      .from("menu_items")
      .select("id, name, stock_qty, low_stock_threshold")
      .in("id", params.menuItemIds)
      .not("stock_qty", "is", null);

    for (const item of lowStockItems ?? []) {
      if (
        typeof item.stock_qty === "number" &&
        item.stock_qty <= item.low_stock_threshold
      ) {
        await dispatchAndLog({
          restaurantId: params.restaurantId,
          orderId: params.orderId,
          eventType: `stock.low.${item.id}`,
          recipient: restaurant.owner_whatsapp,
          templateName: "smartdine_low_stock",
          bodyParameters: [item.name, String(item.stock_qty)],
        });
      }
    }
  }
}

export async function notifyCustomerOrderReady(params: {
  restaurantId: string;
  orderId: string;
  orderNumber: string;
  tableNumber: string;
  customerPhone: string | null;
  whatsappConsent: boolean;
}) {
  if (!params.whatsappConsent || !params.customerPhone) return;

  await dispatchAndLog({
    restaurantId: params.restaurantId,
    orderId: params.orderId,
    eventType: "order.ready.customer",
    recipient: params.customerPhone,
    templateName: "smartdine_order_ready",
    bodyParameters: [params.orderNumber, `Table ${params.tableNumber}`],
  });
}

export async function sendDailySalesSummary(restaurantId: string) {
  const admin = createSupabaseAdminClient();
  const { data: restaurant } = await admin
    .from("restaurants")
    .select("owner_whatsapp, name")
    .eq("id", restaurantId)
    .maybeSingle();

  if (!restaurant?.owner_whatsapp) {
    return {
      ok: false,
      status: "skipped" as const,
      message: "Owner WhatsApp number is not configured in Restaurant Settings.",
    };
  }

  const thirtyDaysAgo = new Date(Date.now() - 30 * 86_400_000).toISOString();
  const { data: ordersData } = await admin
    .from("orders")
    .select("*")
    .eq("restaurant_id", restaurantId)
    .gte("created_at", thirtyDaysAgo);

  const orders = (ordersData ?? []) as Order[];
  const orderIds = orders.map((o) => o.id);
  let orderItems: OrderItem[] = [];
  if (orderIds.length > 0) {
    const { data: itemsData } = await admin
      .from("order_items")
      .select("*")
      .in("order_id", orderIds);
    orderItems = (itemsData ?? []) as OrderItem[];
  }

  const analytics = computeDashboardAnalytics(orders, orderItems);
  const topDishes =
    analytics.popularItems
      .slice(0, 3)
      .map((i) => `${i.name} (${i.quantity})`)
      .join(", ") || "No orders yet";

  await dispatchAndLog({
    restaurantId,
    eventType: `report.daily.${new Date().toISOString().slice(0, 10)}`,
    recipient: restaurant.owner_whatsapp,
    templateName: "smartdine_daily_summary",
    bodyParameters: [
      String(analytics.todayOrders),
      formatINR(analytics.todaySales),
      topDishes,
    ],
  });

  return {
    ok: true,
    todayOrders: analytics.todayOrders,
    todaySales: analytics.todaySales,
  };
}

interface RestaurantNotificationConfig {
  id: string;
  name: string;
  sms_enabled: boolean;
  whatsapp_enabled: boolean;
  sms_provider: SmsProvider;
  sms_sender_id: string | null;
  sms_dlt_template_id: string | null;
  sms_webhook_url: string | null;
  sms_api_key_encrypted: string | null;
  sms_api_secret_encrypted: string | null;
  whatsapp_business_name: string | null;
  whatsapp_phone_number_id: string | null;
  whatsapp_access_token_encrypted: string | null;
  whatsapp_template_name: string | null;
  notification_message_template: string | null;
}

async function claimNotificationEvent(params: {
  restaurantId: string;
  orderId: string | null;
  channel: "sms" | "whatsapp";
  eventType: string;
  eventKey: string | null;
  customerName: string | null;
  recipient: string;
  templateName: string | null;
  payload: Record<string, unknown>;
}): Promise<string | null> {
  const admin = createSupabaseAdminClient();

  if (params.eventKey) {
    const { data: existing } = await admin
      .from("notification_logs")
      .select("id")
      .eq("event_key", params.eventKey)
      .in("status", ["queued", "sent", "delivered"])
      .maybeSingle();

    if (existing) return null;
  }

  const { data: inserted, error } = await admin
    .from("notification_logs")
    .insert({
      restaurant_id: params.restaurantId,
      order_id: params.orderId,
      channel: params.channel,
      event_type: params.eventType,
      event_key: params.eventKey,
      customer_name: params.customerName,
      recipient: params.recipient,
      template_name: params.templateName,
      payload: params.payload,
      status: "queued",
    })
    .select("id")
    .single();

  if (error || !inserted) {
    // Unique constraint 23505 means another concurrent process already claimed it
    return null;
  }

  return inserted.id;
}

async function finalizeNotificationLog(
  logId: string,
  result: {
    status: "sent" | "failed" | "skipped";
    providerMessageId?: string;
    errorMessage?: string;
    retryCount?: number;
  },
) {
  const admin = createSupabaseAdminClient();
  await admin
    .from("notification_logs")
    .update({
      status: result.status,
      provider_message_id: result.providerMessageId ?? null,
      error_message: result.errorMessage ?? null,
      retry_count: result.retryCount ?? 0,
      sent_at: result.status === "sent" ? new Date().toISOString() : null,
    })
    .eq("id", logId);
}

/**
 * Triggers automatic SMS & WhatsApp thank-you notifications ONLY when:
 * 1. Food/order service is completed (status === "served")
 * 2. Final bill is generated and payment is confirmed (payment_status === "paid")
 * 3. Valid Indian mobile number (+91) is present on the order
 *
 * Idempotent per (orderId, channel) via unique event_key.
 * Runs SMS and WhatsApp independently so one failure never blocks the other.
 */
export async function maybeTriggerOrderCompletionNotifications(orderId: string) {
  const admin = createSupabaseAdminClient();
  const { data: order } = await admin
    .from("orders")
    .select(
      "id, restaurant_id, order_number, status, payment_status, total_amount, customer_name, customer_phone, whatsapp_consent, updated_at, created_at",
    )
    .eq("id", orderId)
    .maybeSingle();

  if (!order) return;
  if (order.status !== "served" || order.payment_status !== "paid") return;
  if (!order.customer_phone) return;

  const normalizedPhone = normalizeIndianMobile(order.customer_phone);
  if (!normalizedPhone) return;

  const { data: restaurant } = await admin
    .from("restaurants")
    .select(
      "id, name, sms_enabled, whatsapp_enabled, sms_provider, sms_sender_id, sms_dlt_template_id, sms_webhook_url, sms_api_key_encrypted, sms_api_secret_encrypted, whatsapp_business_name, whatsapp_phone_number_id, whatsapp_access_token_encrypted, whatsapp_template_name, notification_message_template",
    )
    .eq("id", order.restaurant_id)
    .maybeSingle();

  if (!restaurant) return;
  const cfg = restaurant as unknown as RestaurantNotificationConfig;

  const hotelName = cfg.name;
  const amountFormatted = Number(order.total_amount).toFixed(2);
  const dateFormatted = formatNotificationDate(order.updated_at || order.created_at);
  const messageText = formatThankYouMessage(cfg.notification_message_template, {
    hotelName,
    orderId: order.order_number,
    amount: amountFormatted,
    date: dateFormatted,
  });

  const tasks: Promise<void>[] = [];

  if (cfg.sms_enabled) {
    tasks.push(
      (async () => {
        const eventKey = `order.completed.paid:${order.id}:sms`;
        const logId = await claimNotificationEvent({
          restaurantId: cfg.id,
          orderId: order.id,
          channel: "sms",
          eventType: "order.completed.paid.sms",
          eventKey,
          customerName: order.customer_name ?? null,
          recipient: normalizedPhone,
          templateName: cfg.sms_dlt_template_id ?? "thank_you_bill_sms",
          payload: {
            hotelName,
            orderNumber: order.order_number,
            amount: amountFormatted,
            date: dateFormatted,
            message: messageText,
          },
        });
        if (!logId) return;

        const res = await sendSmsNotification({
          to: normalizedPhone,
          message: messageText,
          provider: cfg.sms_provider,
          senderId: cfg.sms_sender_id,
          dltTemplateId: cfg.sms_dlt_template_id,
          webhookUrl: cfg.sms_webhook_url,
          apiKey: cfg.sms_api_key_encrypted,
          apiSecret: cfg.sms_api_secret_encrypted,
        });

        await finalizeNotificationLog(logId, res);
      })(),
    );
  }

  if (cfg.whatsapp_enabled && order.whatsapp_consent) {
    tasks.push(
      (async () => {
        const eventKey = `order.completed.paid:${order.id}:whatsapp`;
        const templateName = cfg.whatsapp_template_name?.trim() || "smartdine_payment_thank_you";
        const businessDisplayName = cfg.whatsapp_business_name?.trim() || hotelName;
        const logId = await claimNotificationEvent({
          restaurantId: cfg.id,
          orderId: order.id,
          channel: "whatsapp",
          eventType: "order.completed.paid.whatsapp",
          eventKey,
          customerName: order.customer_name ?? null,
          recipient: normalizedPhone,
          templateName,
          payload: {
            hotelName: businessDisplayName,
            orderNumber: order.order_number,
            amount: amountFormatted,
            date: dateFormatted,
            message: messageText,
          },
        });
        if (!logId) return;

        const res = await sendWhatsAppTemplate({
          to: normalizedPhone,
          templateName,
          bodyParameters: [
            businessDisplayName,
            order.order_number,
            `₹${amountFormatted}`,
            dateFormatted,
          ],
          phoneNumberId: cfg.whatsapp_phone_number_id,
          accessToken: cfg.whatsapp_access_token_encrypted,
        });

        await finalizeNotificationLog(logId, res);
      })(),
    );
  }

  await Promise.allSettled(tasks);
}

export async function sendTestCustomerNotification(params: {
  restaurantId: string;
  channel: "sms" | "whatsapp";
  to: string;
}) {
  const normalizedPhone = normalizeIndianMobile(params.to);
  if (!normalizedPhone) {
    return {
      ok: false,
      status: "failed" as const,
      errorMessage: "Enter a valid 10-digit Indian mobile number (+91).",
    };
  }

  const admin = createSupabaseAdminClient();
  const { data: restaurant } = await admin
    .from("restaurants")
    .select(
      "id, name, sms_enabled, whatsapp_enabled, sms_provider, sms_sender_id, sms_dlt_template_id, sms_webhook_url, sms_api_key_encrypted, sms_api_secret_encrypted, whatsapp_business_name, whatsapp_phone_number_id, whatsapp_access_token_encrypted, whatsapp_template_name, notification_message_template",
    )
    .eq("id", params.restaurantId)
    .maybeSingle();

  if (!restaurant) {
    return {
      ok: false,
      status: "failed" as const,
      errorMessage: "Restaurant configuration not found.",
    };
  }

  const cfg = restaurant as unknown as RestaurantNotificationConfig;
  const hotelName = cfg.name;
  const testOrderId = "TEST-101";
  const testAmount = "450.00";
  const testDate = formatNotificationDate();

  const messageText = formatThankYouMessage(cfg.notification_message_template, {
    hotelName,
    orderId: testOrderId,
    amount: testAmount,
    date: testDate,
  });

  if (params.channel === "sms") {
    const res = await sendSmsNotification({
      to: normalizedPhone,
      message: messageText,
      provider: cfg.sms_provider,
      senderId: cfg.sms_sender_id,
      dltTemplateId: cfg.sms_dlt_template_id,
      webhookUrl: cfg.sms_webhook_url,
      apiKey: cfg.sms_api_key_encrypted,
      apiSecret: cfg.sms_api_secret_encrypted,
    });

    await admin.from("notification_logs").insert({
      restaurant_id: cfg.id,
      order_id: null,
      channel: "sms",
      event_type: "notification.test.sms",
      event_key: null,
      customer_name: "Test Recipient",
      recipient: normalizedPhone,
      template_name: cfg.sms_dlt_template_id ?? "thank_you_bill_sms",
      payload: { test: true, message: messageText },
      status: res.status,
      provider_message_id: res.providerMessageId ?? null,
      error_message: res.errorMessage ?? null,
      retry_count: res.retryCount,
      sent_at: res.status === "sent" ? new Date().toISOString() : null,
    });

    return {
      ok: res.status === "sent",
      status: res.status,
      providerMessageId: res.providerMessageId,
      errorMessage: res.errorMessage,
    };
  }

  const templateName = cfg.whatsapp_template_name?.trim() || "smartdine_payment_thank_you";
  const businessDisplayName = cfg.whatsapp_business_name?.trim() || hotelName;
  const res = await sendWhatsAppTemplate({
    to: normalizedPhone,
    templateName,
    bodyParameters: [businessDisplayName, testOrderId, `₹${testAmount}`, testDate],
    phoneNumberId: cfg.whatsapp_phone_number_id,
    accessToken: cfg.whatsapp_access_token_encrypted,
  });

  await admin.from("notification_logs").insert({
    restaurant_id: cfg.id,
    order_id: null,
    channel: "whatsapp",
    event_type: "notification.test.whatsapp",
    event_key: null,
    customer_name: "Test Recipient",
    recipient: normalizedPhone,
    template_name: templateName,
    payload: { test: true, hotelName: businessDisplayName, message: messageText },
    status: res.status,
    provider_message_id: res.providerMessageId ?? null,
    error_message: res.errorMessage ?? null,
    retry_count: res.retryCount ?? 0,
    sent_at: res.status === "sent" ? new Date().toISOString() : null,
  });

  return {
    ok: res.status === "sent",
    status: res.status,
    providerMessageId: res.providerMessageId,
    errorMessage: res.errorMessage,
  };
}
