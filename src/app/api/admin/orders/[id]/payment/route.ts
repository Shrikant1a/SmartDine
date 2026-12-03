import { NextResponse, type NextRequest } from "next/server";
import { AuthorizationError, requireApiStaffPermission } from "@/lib/auth/session";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { uuidSchema, normalizeIndianMobile } from "@/lib/validation/common";
import { markPaymentPaidSchema } from "@/lib/validation/admin";
import { recordLoyaltyStamp, removeLoyaltyStamp } from "@/services/loyalty-server";
import { maybeTriggerOrderCompletionNotifications } from "@/services/notifications";
import {
  formatNotificationDate,
  formatThankYouMessage,
} from "@/lib/notifications/template";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireApiStaffPermission("payments:collect_cash");
    const { id } = await context.params;
    const parsedId = uuidSchema.safeParse(id);
    if (!parsedId.success) {
      return NextResponse.json({ error: "Invalid order ID" }, { status: 400 });
    }

    const body = await request.json().catch(() => null);
    const parsed = markPaymentPaidSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payment status" }, { status: 400 });
    }

    if (
      parsed.data.paymentStatus === "refunded" &&
      session.staff.role !== "owner"
    ) {
      return NextResponse.json(
        { error: "Only the owner can mark payments as refunded." },
        { status: 403 },
      );
    }

    const admin = createSupabaseAdminClient();
    const { data: order, error: fetchErr } = await admin
      .from("orders")
      .select(
        "id, restaurant_id, table_id, order_number, total_amount, payment_mode, payment_status, customer_name, customer_phone",
      )
      .eq("id", parsedId.data)
      .eq("restaurant_id", session.staff.restaurant_id)
      .maybeSingle();

    if (fetchErr || !order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (order.payment_mode === "online" && parsed.data.paymentStatus === "paid") {
      return NextResponse.json(
        { error: "Online payments can only be marked paid via verified Razorpay webhook." },
        { status: 400 },
      );
    }

    const nowIso = new Date().toISOString();
    const [{ error: orderUpdErr }, { error: payUpdErr }] = await Promise.all([
      admin
        .from("orders")
        .update({ payment_status: parsed.data.paymentStatus })
        .eq("id", order.id),
      admin
        .from("payments")
        .update({
          status: parsed.data.paymentStatus,
          verified_at: parsed.data.paymentStatus === "paid" ? nowIso : undefined,
        })
        .eq("order_id", order.id),
    ]);

    if (orderUpdErr || payUpdErr) {
      return NextResponse.json({ error: "Failed to update payment status" }, { status: 500 });
    }

    // Auto-free table if order is paid and no other active/unpaid orders remain on this table
    if (parsed.data.paymentStatus === "paid" && order.table_id) {
      try {
        const { data: remainingOrders } = await admin
          .from("orders")
          .select("id")
          .eq("table_id", order.table_id)
          .neq("id", order.id)
          .neq("status", "cancelled")
          .or("status.neq.served,payment_status.neq.paid")
          .limit(1);

        if (!remainingOrders || remainingOrders.length === 0) {
          await admin
            .from("restaurant_tables")
            .update({ status: "available" })
            .eq("id", order.table_id);
        }
      } catch (err) {
        console.error("Auto table release error:", err);
      }
    }

    // Loyalty Stamps management
    if (parsed.data.paymentStatus === "paid" && order.customer_phone) {
      try {
        await recordLoyaltyStamp({
          restaurantId: order.restaurant_id,
          customerPhone: order.customer_phone,
          customerName: order.customer_name,
          billId: order.id,
        });
      } catch (e) {
        console.error("Loyalty stamp error:", e);
      }
    } else if (parsed.data.paymentStatus === "refunded") {
      try {
        await removeLoyaltyStamp(order.id);
      } catch (e) {
        console.error("Loyalty stamp remove error:", e);
      }
    }

    await admin.from("audit_logs").insert({
      restaurant_id: session.staff.restaurant_id,
      staff_id: session.staff.id,
      actor_role: session.staff.role,
      action: `payment.${parsed.data.paymentStatus}`,
      entity_type: "order",
      entity_id: order.id,
      old_values: { payment_status: order.payment_status },
      new_values: { payment_status: parsed.data.paymentStatus },
    });

    let shareLinks: {
      phone: string;
      orderNumber: string;
      whatsappUrl: string;
      smsUrl: string;
      message: string;
      autoEnabled: boolean;
    } | null = null;

    if (parsed.data.paymentStatus === "paid") {
      void maybeTriggerOrderCompletionNotifications(order.id).catch((err) =>
        console.error("[admin/orders/payment] Notification dispatch error:", err),
      );

      const normalizedPhone = order.customer_phone
        ? normalizeIndianMobile(order.customer_phone)
        : null;
      if (normalizedPhone) {
        const { data: restaurant } = await admin
          .from("restaurants")
          .select("name, notification_message_template, sms_enabled, whatsapp_enabled")
          .eq("id", session.staff.restaurant_id)
          .maybeSingle();

        const message = formatThankYouMessage(
          restaurant?.notification_message_template,
          {
            hotelName: restaurant?.name ?? "Hotel",
            orderId: order.order_number,
            amount: Number(order.total_amount).toFixed(2),
            date: formatNotificationDate(nowIso),
          },
        );
        const waDigits = normalizedPhone.replace(/^\+/, "");
        const encodedMsg = encodeURIComponent(message);
        shareLinks = {
          phone: normalizedPhone,
          orderNumber: order.order_number,
          whatsappUrl: `https://wa.me/${waDigits}?text=${encodedMsg}`,
          smsUrl: `sms:${normalizedPhone}?body=${encodedMsg}`,
          message,
          autoEnabled: Boolean(
            restaurant?.sms_enabled || restaurant?.whatsapp_enabled,
          ),
        };
      }
    }

    return NextResponse.json({ ok: true, shareLinks });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to update payment status" }, { status: 500 });
  }
}
