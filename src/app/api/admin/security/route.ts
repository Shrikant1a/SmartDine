import { NextResponse } from "next/server";
import { AuthorizationError, requireApiStaffPermission } from "@/lib/auth/session";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { LocationSecurityLog } from "@/types/database";

export async function GET() {
  try {
    const session = await requireApiStaffPermission("orders:view");
    const admin = createSupabaseAdminClient();
    const restaurantId = session.staff.restaurant_id;

    const [restRes, logsRes] = await Promise.all([
      admin
        .from("restaurants")
        .select(
          "gps_verification_enabled, allowed_radius_meters, max_gps_accuracy_meters, session_expiry_minutes",
        )
        .eq("id", restaurantId)
        .maybeSingle(),
      admin
        .from("location_security_logs")
        .select("*")
        .eq("restaurant_id", restaurantId)
        .order("created_at", { ascending: false })
        .limit(200),
    ]);

    const logs = (logsRes.data ?? []) as LocationSecurityLog[];

    let successfulVerifications = 0;
    let failedVerifications = 0;
    let blockedExternalAttempts = 0;
    let invalidQrAttempts = 0;
    let expiredSessions = 0;

    const tableMap = new Map<
      string,
      {
        tableNumber: string;
        verifiedCount: number;
        blockedCount: number;
        lastActivityAt: string;
      }
    >();

    for (const log of logs) {
      if (log.event_type === "location_verified") successfulVerifications++;
      else if (
        log.event_type === "location_failed" ||
        log.event_type === "poor_accuracy" ||
        log.event_type === "permission_denied"
      ) {
        failedVerifications++;
      } else if (
        log.event_type === "blocked_outside_radius" ||
        log.event_type === "unverified_order_blocked"
      ) {
        blockedExternalAttempts++;
      } else if (log.event_type === "invalid_qr") {
        invalidQrAttempts++;
      } else if (log.event_type === "session_expired") {
        expiredSessions++;
      }

      if (log.table_number) {
        const current = tableMap.get(log.table_number) ?? {
          tableNumber: log.table_number,
          verifiedCount: 0,
          blockedCount: 0,
          lastActivityAt: log.created_at,
        };
        if (log.event_type === "location_verified") {
          current.verifiedCount++;
        } else if (
          log.event_type === "blocked_outside_radius" ||
          log.event_type === "unverified_order_blocked" ||
          log.event_type === "poor_accuracy" ||
          log.event_type === "permission_denied" ||
          log.event_type === "location_failed"
        ) {
          current.blockedCount++;
        }
        tableMap.set(log.table_number, current);
      }
    }

    return NextResponse.json({
      config: {
        gpsVerificationEnabled: Boolean(restRes.data?.gps_verification_enabled),
        allowedRadiusMeters: restRes.data?.allowed_radius_meters ?? 50,
        maxGpsAccuracyMeters: restRes.data?.max_gps_accuracy_meters ?? 30,
        sessionExpiryMinutes: restRes.data?.session_expiry_minutes ?? 30,
      },
      summary: {
        successfulVerifications,
        failedVerifications,
        blockedExternalAttempts,
        invalidQrAttempts,
        expiredSessions,
      },
      tableActivity: Array.from(tableMap.values()),
      recentEvents: logs.slice(0, 20),
    });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json(
      { error: "Failed to load security monitoring data" },
      { status: 500 },
    );
  }
}
