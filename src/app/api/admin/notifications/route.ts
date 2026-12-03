import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { AuthorizationError, requireApiStaffPermission } from "@/lib/auth/session";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { DEFAULT_NOTIFICATION_TEMPLATE } from "@/lib/notifications/template";

const updateNotificationSettingsSchema = z.object({
  smsEnabled: z.boolean(),
  whatsappEnabled: z.boolean(),
  smsProvider: z.enum(["twilio", "msg91", "fast2sms", "webhook"]),
  smsSenderId: z.string().trim().max(40).optional().or(z.literal("")),
  smsDltTemplateId: z.string().trim().max(80).optional().or(z.literal("")),
  smsWebhookUrl: z
    .string()
    .trim()
    .max(300)
    .refine(
      (v) => !v || v.startsWith("https://") || v.startsWith("http://"),
      "Webhook URL must start with http:// or https://",
    )
    .optional()
    .or(z.literal("")),
  smsApiKey: z.string().trim().max(300).optional(),
  smsApiSecret: z.string().trim().max(300).optional(),
  clearSmsApiKey: z.boolean().optional(),
  clearSmsApiSecret: z.boolean().optional(),
  whatsappBusinessName: z.string().trim().max(100).optional().or(z.literal("")),
  whatsappPhoneNumberId: z.string().trim().max(80).optional().or(z.literal("")),
  whatsappAccessToken: z.string().trim().max(500).optional(),
  clearWhatsappAccessToken: z.boolean().optional(),
  whatsappTemplateName: z.string().trim().min(1).max(120),
  notificationMessageTemplate: z.string().trim().max(2000).optional().or(z.literal("")),
});

export async function GET() {
  try {
    const session = await requireApiStaffPermission("settings:view");
    const admin = createSupabaseAdminClient();

    const [{ data: restaurant, error: restErr }, { data: logs, error: logsErr }] =
      await Promise.all([
        admin
          .from("restaurants")
          .select(
            "id, name, sms_enabled, whatsapp_enabled, sms_provider, sms_sender_id, sms_dlt_template_id, sms_webhook_url, sms_api_key_encrypted, sms_api_secret_encrypted, whatsapp_business_name, whatsapp_phone_number_id, whatsapp_access_token_encrypted, whatsapp_template_name, notification_message_template",
          )
          .eq("id", session.staff.restaurant_id)
          .single(),
        admin
          .from("notification_logs")
          .select(
            "id, order_id, channel, event_type, customer_name, recipient, template_name, status, provider_message_id, error_message, retry_count, sent_at, created_at",
          )
          .eq("restaurant_id", session.staff.restaurant_id)
          .order("created_at", { ascending: false })
          .limit(100),
      ]);

    if (restErr || !restaurant) {
      return NextResponse.json(
        { error: "Failed to load notification settings" },
        { status: 500 },
      );
    }

    // Resolve order numbers for notification history
    const orderIds = [
      ...new Set(
        (logs ?? [])
          .map((l) => l.order_id)
          .filter((id): id is string => Boolean(id)),
      ),
    ];

    const orderMap = new Map<string, { orderNumber: string; customerName: string | null }>();
    if (orderIds.length > 0) {
      const { data: orders } = await admin
        .from("orders")
        .select("id, order_number, customer_name")
        .in("id", orderIds);

      for (const ord of orders ?? []) {
        orderMap.set(ord.id, {
          orderNumber: ord.order_number,
          customerName: ord.customer_name,
        });
      }
    }

    const history = (logs ?? []).map((log) => {
      const ord = log.order_id ? orderMap.get(log.order_id) : undefined;
      return {
        id: log.id,
        orderId: log.order_id,
        orderNumber: ord?.orderNumber ?? null,
        customerName: log.customer_name ?? ord?.customerName ?? null,
        channel: log.channel,
        eventType: log.event_type,
        recipient: log.recipient,
        templateName: log.template_name,
        status: log.status,
        providerMessageId: log.provider_message_id,
        errorMessage: log.error_message,
        retryCount: log.retry_count,
        sentAt: log.sent_at,
        createdAt: log.created_at,
      };
    });

    return NextResponse.json({
      settings: {
        restaurantName: restaurant.name,
        smsEnabled: Boolean(restaurant.sms_enabled),
        whatsappEnabled: Boolean(restaurant.whatsapp_enabled),
        smsProvider: restaurant.sms_provider ?? "twilio",
        smsSenderId: restaurant.sms_sender_id ?? "",
        smsDltTemplateId: restaurant.sms_dlt_template_id ?? "",
        smsWebhookUrl: restaurant.sms_webhook_url ?? "",
        hasSmsApiKey: Boolean(restaurant.sms_api_key_encrypted),
        hasSmsApiSecret: Boolean(restaurant.sms_api_secret_encrypted),
        whatsappBusinessName: restaurant.whatsapp_business_name ?? restaurant.name,
        whatsappPhoneNumberId: restaurant.whatsapp_phone_number_id ?? "",
        hasWhatsappAccessToken: Boolean(restaurant.whatsapp_access_token_encrypted),
        whatsappTemplateName:
          restaurant.whatsapp_template_name ?? "smartdine_payment_thank_you",
        notificationMessageTemplate:
          restaurant.notification_message_template ?? DEFAULT_NOTIFICATION_TEMPLATE,
        envWhatsappConfigured: Boolean(
          process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID,
        ),
        envSmsConfigured: Boolean(
          process.env.SMS_API_KEY || process.env.TWILIO_ACCOUNT_SID,
        ),
      },
      history: logsErr ? [] : history,
    });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json(
      { error: "Failed to load notification settings" },
      { status: 500 },
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await requireApiStaffPermission("settings:manage");
    const body = await request.json().catch(() => null);
    const parsed = updateNotificationSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid notification settings" },
        { status: 400 },
      );
    }

    const d = parsed.data;
    const updatePayload: Record<string, unknown> = {
      sms_enabled: d.smsEnabled,
      whatsapp_enabled: d.whatsappEnabled,
      sms_provider: d.smsProvider,
      sms_sender_id: d.smsSenderId || null,
      sms_dlt_template_id: d.smsDltTemplateId || null,
      sms_webhook_url: d.smsWebhookUrl || null,
      whatsapp_business_name: d.whatsappBusinessName || null,
      whatsapp_phone_number_id: d.whatsappPhoneNumberId || null,
      whatsapp_template_name: d.whatsappTemplateName,
      notification_message_template: d.notificationMessageTemplate || null,
    };

    if (d.clearSmsApiKey) {
      updatePayload.sms_api_key_encrypted = null;
    } else if (d.smsApiKey) {
      updatePayload.sms_api_key_encrypted = d.smsApiKey;
    }

    if (d.clearSmsApiSecret) {
      updatePayload.sms_api_secret_encrypted = null;
    } else if (d.smsApiSecret) {
      updatePayload.sms_api_secret_encrypted = d.smsApiSecret;
    }

    if (d.clearWhatsappAccessToken) {
      updatePayload.whatsapp_access_token_encrypted = null;
    } else if (d.whatsappAccessToken) {
      updatePayload.whatsapp_access_token_encrypted = d.whatsappAccessToken;
    }

    const admin = createSupabaseAdminClient();
    const { data: updated, error } = await admin
      .from("restaurants")
      .update(updatePayload)
      .eq("id", session.staff.restaurant_id)
      .select("id, sms_enabled, whatsapp_enabled, sms_provider")
      .single();

    if (error || !updated) {
      return NextResponse.json(
        { error: "Failed to save notification settings" },
        { status: 500 },
      );
    }

    await admin.from("audit_logs").insert({
      restaurant_id: session.staff.restaurant_id,
      staff_id: session.staff.id,
      actor_role: session.staff.role,
      action: "restaurant.notifications.update",
      entity_type: "restaurant",
      entity_id: updated.id,
      new_values: {
        sms_enabled: updated.sms_enabled,
        whatsapp_enabled: updated.whatsapp_enabled,
        sms_provider: updated.sms_provider,
      },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json(
      { error: "Failed to save notification settings" },
      { status: 500 },
    );
  }
}
