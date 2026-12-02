import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { resolveTableByRawToken } from "@/services/customer-menu";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { logLocationSecurityEvent } from "@/lib/security/location-sessions";

const logEventSchema = z.object({
  token: z.string().trim().min(10),
  eventType: z.enum(["permission_denied", "location_failed"]),
  details: z.string().trim().max(240).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const rate = checkRateLimit(`sec-log:${ip}`, 20, 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json({ ok: false }, { status: 429 });
    }

    const body = await request.json().catch(() => null);
    const parsed = logEventSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const table = await resolveTableByRawToken(parsed.data.token);
    if (!table) {
      return NextResponse.json({ ok: false }, { status: 404 });
    }

    await logLocationSecurityEvent({
      restaurantId: table.restaurant_id,
      tableId: table.id,
      tableNumber: table.table_number,
      eventType: parsed.data.eventType,
      details: parsed.data.details ?? null,
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
