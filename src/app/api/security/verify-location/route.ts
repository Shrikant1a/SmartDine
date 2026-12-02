import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { resolveTableByRawToken } from "@/services/customer-menu";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getServerEnv } from "@/lib/env-server";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { evaluateLocationVerification } from "@/lib/security/geo";
import {
  createTableSessionRecord,
  logLocationSecurityEvent,
} from "@/lib/security/location-sessions";
import {
  signTableSession,
  TABLE_SESSION_COOKIE_NAME,
} from "@/lib/security/qr";

const verifyLocationSchema = z.object({
  token: z.string().trim().min(10, "Invalid QR token"),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  accuracy: z.number().positive().max(100_000).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const rate = checkRateLimit(`verify-loc:${ip}`, 25, 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many verification attempts. Please wait ${rate.retryAfterSeconds}s.`,
          code: "RATE_LIMITED",
        },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        },
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = verifyLocationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid location payload",
          code: "INVALID_PAYLOAD",
        },
        { status: 400 },
      );
    }

    const table = await resolveTableByRawToken(parsed.data.token);
    const admin = createSupabaseAdminClient();

    if (!table) {
      // Log invalid QR attempt against the primary restaurant if available
      const { data: rest } = await admin
        .from("restaurants")
        .select("id")
        .limit(1)
        .maybeSingle();
      if (rest?.id) {
        await logLocationSecurityEvent({
          restaurantId: rest.id,
          eventType: "invalid_qr",
          details: "Invalid or revoked QR token submitted during location verification",
        });
      }
      return NextResponse.json(
        {
          error: "Invalid or inactive QR code.",
          code: "INVALID_QR",
        },
        { status: 404 },
      );
    }

    const { data: restaurant, error: restErr } = await admin
      .from("restaurants")
      .select(
        "id, name, latitude, longitude, allowed_radius_meters, max_gps_accuracy_meters, session_expiry_minutes, gps_verification_enabled",
      )
      .eq("id", table.restaurant_id)
      .maybeSingle();

    if (restErr || !restaurant) {
      return NextResponse.json(
        { error: "Restaurant configuration not found.", code: "NOT_FOUND" },
        { status: 404 },
      );
    }

    const evaluation = evaluateLocationVerification({
      gpsEnabled: Boolean(restaurant.gps_verification_enabled),
      restaurantLat: restaurant.latitude,
      restaurantLng: restaurant.longitude,
      allowedRadiusMeters: restaurant.allowed_radius_meters ?? 50,
      maxAccuracyMeters: restaurant.max_gps_accuracy_meters ?? 30,
      customerLat: parsed.data.latitude,
      customerLng: parsed.data.longitude,
      accuracyMeters: parsed.data.accuracy,
    });

    if (!evaluation.allowed) {
      const eventType =
        evaluation.status === "outside_premises"
          ? "blocked_outside_radius"
          : evaluation.status === "poor_accuracy"
            ? "poor_accuracy"
            : "location_failed";

      await logLocationSecurityEvent({
        restaurantId: restaurant.id,
        tableId: table.id,
        tableNumber: table.table_number,
        eventType,
        distanceMeters: evaluation.distanceMeters,
        accuracyMeters: evaluation.accuracyMeters,
        configuredRadiusMeters: evaluation.allowedRadiusMeters,
        details: evaluation.message,
      });

      const statusCode =
        evaluation.status === "outside_premises" ? 403 : 400;

      return NextResponse.json(
        {
          ok: false,
          code: evaluation.status.toUpperCase(),
          error: evaluation.message,
          distanceMeters: evaluation.distanceMeters,
          allowedRadiusMeters: evaluation.allowedRadiusMeters,
          accuracyMeters: evaluation.accuracyMeters,
          maxAccuracyMeters: evaluation.maxAccuracyMeters,
        },
        { status: statusCode },
      );
    }

    const expiryMinutes = restaurant.session_expiry_minutes ?? 30;
    const verificationStatus = restaurant.gps_verification_enabled
      ? "verified"
      : "bypassed_disabled";

    const dbSession = await createTableSessionRecord({
      restaurantId: restaurant.id,
      tableId: table.id,
      tokenVersion: table.token_version,
      verificationStatus,
      distanceMeters: evaluation.distanceMeters,
      accuracyMeters: evaluation.accuracyMeters,
      sessionExpiryMinutes: expiryMinutes,
    });

    if (restaurant.gps_verification_enabled) {
      await logLocationSecurityEvent({
        restaurantId: restaurant.id,
        tableId: table.id,
        tableNumber: table.table_number,
        eventType: "location_verified",
        distanceMeters: evaluation.distanceMeters,
        accuracyMeters: evaluation.accuracyMeters,
        configuredRadiusMeters: evaluation.allowedRadiusMeters,
        details: `Verified within ${evaluation.allowedRadiusMeters}m radius`,
      });
    }

    const env = getServerEnv();
    const signedCookie = signTableSession(
      {
        tableId: table.id,
        restaurantId: table.restaurant_id,
        tableNumber: table.table_number,
        tokenVersion: table.token_version,
        sessionId: dbSession.sessionId,
        gpsVerified: verificationStatus === "verified",
      },
      env.TABLE_SESSION_SECRET,
      dbSession.ttlSeconds,
    );

    const response = NextResponse.json({
      ok: true,
      status: "verified",
      gpsEnabled: Boolean(restaurant.gps_verification_enabled),
      distanceMeters: evaluation.distanceMeters,
      allowedRadiusMeters: evaluation.allowedRadiusMeters,
      expiresAt: dbSession.expiresAt,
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
      maxAge: dbSession.ttlSeconds,
    });

    return response;
  } catch (err) {
    console.error("[api/security/verify-location] Error:", err);
    return NextResponse.json(
      { error: "Unable to verify your location.", code: "SERVER_ERROR" },
      { status: 500 },
    );
  }
}
