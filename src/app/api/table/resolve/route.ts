import { NextResponse, type NextRequest } from "next/server";
import { resolveTableSchema } from "@/lib/validation/order";
import { resolveTableByRawToken } from "@/services/customer-menu";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getServerEnv } from "@/lib/env-server";
import {
  signTableSession,
  TABLE_SESSION_COOKIE_NAME,
} from "@/lib/security/qr";
import {
  createTableSessionRecord,
  logLocationSecurityEvent,
} from "@/lib/security/location-sessions";
import { checkRateLimit } from "@/lib/security/rate-limit";

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const limit = checkRateLimit(`table-resolve:${ip}`, 30, 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many requests. Please wait a moment." },
        { status: 429 },
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = resolveTableSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid QR token" }, { status: 400 });
    }

    const table = await resolveTableByRawToken(parsed.data.token);
    const admin = createSupabaseAdminClient();
    if (!table) {
      const { data: rest } = await admin
        .from("restaurants")
        .select("id")
        .limit(1)
        .maybeSingle();
      if (rest?.id) {
        await logLocationSecurityEvent({
          restaurantId: rest.id,
          eventType: "invalid_qr",
          details: "Invalid or inactive QR code scanned at table resolve",
        });
      }
      return NextResponse.json(
        { error: "This table QR code is invalid, inactive, or has been revoked." },
        { status: 404 },
      );
    }

    const { data: restaurant } = await admin
      .from("restaurants")
      .select("gps_verification_enabled, session_expiry_minutes")
      .eq("id", table.restaurant_id)
      .maybeSingle();

    const gpsEnabled = Boolean(restaurant?.gps_verification_enabled);

    // When GPS verification is enabled, do not issue a verified order session yet
    if (gpsEnabled) {
      return NextResponse.json({
        ok: true,
        requiresLocationVerification: true,
        table: {
          id: table.id,
          restaurantId: table.restaurant_id,
          tableNumber: table.table_number,
          label: table.label,
        },
      });
    }

    const sessionExpiryMinutes = restaurant?.session_expiry_minutes ?? 30;
    let sessionId: string | undefined;
    let ttlSeconds = Math.max(5, sessionExpiryMinutes) * 60;
    let expiresAt = new Date(Date.now() + ttlSeconds * 1000).toISOString();

    try {
      const dbSession = await createTableSessionRecord({
        restaurantId: table.restaurant_id,
        tableId: table.id,
        tokenVersion: table.token_version,
        verificationStatus: "bypassed_disabled",
        sessionExpiryMinutes,
      });
      sessionId = dbSession.sessionId;
      ttlSeconds = dbSession.ttlSeconds;
      expiresAt = dbSession.expiresAt;
    } catch (sessionErr) {
      // If migration 0008 (table_sessions) is not yet applied and GPS is disabled,
      // fall back to a signed HMAC table session cookie so QR ordering still works.
      console.warn(
        "[api/table/resolve] Falling back to stateless signed table session:",
        sessionErr,
      );
    }

    const env = getServerEnv();
    const signedCookie = signTableSession(
      {
        tableId: table.id,
        restaurantId: table.restaurant_id,
        tableNumber: table.table_number,
        tokenVersion: table.token_version,
        sessionId,
        gpsVerified: false,
      },
      env.TABLE_SESSION_SECRET,
      ttlSeconds,
    );

    const response = NextResponse.json({
      ok: true,
      requiresLocationVerification: false,
      expiresAt,
      table: {
        id: table.id,
        restaurantId: table.restaurant_id,
        tableNumber: table.table_number,
        label: table.label,
      },
    });

    response.cookies.set(TABLE_SESSION_COOKIE_NAME, signedCookie, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: ttlSeconds,
    });

    return response;
  } catch (err) {
    console.error("[api/table/resolve] Error:", err);
    return NextResponse.json(
      { error: "Could not verify table QR code." },
      { status: 500 },
    );
  }
}
