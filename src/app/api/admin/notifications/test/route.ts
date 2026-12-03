import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { AuthorizationError, requireApiStaffPermission } from "@/lib/auth/session";
import { indianPhoneSchema } from "@/lib/validation/common";
import { sendTestCustomerNotification } from "@/services/notifications";

const testNotificationSchema = z.object({
  channel: z.enum(["sms", "whatsapp"]),
  to: indianPhoneSchema,
});

export async function POST(request: NextRequest) {
  try {
    const session = await requireApiStaffPermission("settings:manage");
    const body = await request.json().catch(() => null);
    const parsed = testNotificationSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid test payload" },
        { status: 400 },
      );
    }

    const result = await sendTestCustomerNotification({
      restaurantId: session.staff.restaurant_id,
      channel: parsed.data.channel,
      to: parsed.data.to,
    });

    return NextResponse.json(result, { status: result.ok ? 200 : 200 });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json(
      { error: "Failed to send test notification" },
      { status: 500 },
    );
  }
}
