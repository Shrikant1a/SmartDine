import "server-only";
import { cookies } from "next/headers";
import { getServerEnv } from "@/lib/env-server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  TABLE_SESSION_COOKIE_NAME,
  verifyTableSession,
  type TableSessionPayload,
} from "@/lib/security/qr";
import { logLocationSecurityEvent } from "@/lib/security/location-sessions";

export interface VerifiedTableSessionResult {
  valid: boolean;
  reason?:
    | "missing"
    | "invalid_signature"
    | "inactive_table"
    | "token_rotated"
    | "session_not_found"
    | "session_revoked"
    | "session_expired"
    | "gps_unverified";
  session: TableSessionPayload | null;
  expiresAt?: string;
}

export async function inspectVerifiedTableSession(): Promise<VerifiedTableSessionResult> {
  const cookieStore = await cookies();
  const rawCookie = cookieStore.get(TABLE_SESSION_COOKIE_NAME)?.value;
  if (!rawCookie) {
    return { valid: false, reason: "missing", session: null };
  }

  const env = getServerEnv();
  const session = verifyTableSession(rawCookie, env.TABLE_SESSION_SECRET);
  if (!session) {
    return { valid: false, reason: "invalid_signature", session: null };
  }

  const admin = createSupabaseAdminClient();
  const [tableRes, restRes] = await Promise.all([
    admin
      .from("restaurant_tables")
      .select("id, restaurant_id, table_number, token_version, is_active")
      .eq("id", session.tableId)
      .eq("is_active", true)
      .maybeSingle(),
    admin
      .from("restaurants")
      .select("id, gps_verification_enabled")
      .eq("id", session.restaurantId)
      .maybeSingle(),
  ]);

  if (tableRes.error || !tableRes.data) {
    return { valid: false, reason: "inactive_table", session: null };
  }

  if (tableRes.data.token_version !== session.tokenVersion) {
    return { valid: false, reason: "token_rotated", session: null };
  }

  const gpsEnabled = Boolean(restRes.data?.gps_verification_enabled);

  // When GPS verification is enabled, a persisted verified table_sessions record is mandatory
  if (session.sessionId) {
    const { data: dbSession, error: sessErr } = await admin
      .from("table_sessions")
      .select("id, table_id, restaurant_id, token_version, verification_status, session_status, expires_at")
      .eq("id", session.sessionId)
      .eq("table_id", session.tableId)
      .eq("restaurant_id", session.restaurantId)
      .maybeSingle();

    if (sessErr || !dbSession) {
      return { valid: false, reason: "session_not_found", session: null };
    }

    if (dbSession.token_version !== tableRes.data.token_version) {
      return { valid: false, reason: "token_rotated", session: null };
    }

    if (dbSession.session_status === "revoked" || dbSession.verification_status === "revoked") {
      return { valid: false, reason: "session_revoked", session: null };
    }

    const isExpired =
      dbSession.session_status === "expired" ||
      new Date(dbSession.expires_at).getTime() <= Date.now();

    if (isExpired) {
      if (dbSession.session_status === "active") {
        await admin
          .from("table_sessions")
          .update({ session_status: "expired", verification_status: "expired" })
          .eq("id", dbSession.id);
        await logLocationSecurityEvent({
          restaurantId: session.restaurantId,
          tableId: session.tableId,
          tableNumber: tableRes.data.table_number,
          eventType: "session_expired",
          details: "Table ordering session expired",
        });
      }
      return { valid: false, reason: "session_expired", session: null };
    }

    if (gpsEnabled && dbSession.verification_status !== "verified") {
      return { valid: false, reason: "gps_unverified", session: null };
    }

    return {
      valid: true,
      session: {
        ...session,
        tableNumber: tableRes.data.table_number,
        restaurantId: tableRes.data.restaurant_id,
        gpsVerified: dbSession.verification_status === "verified",
      },
      expiresAt: dbSession.expires_at,
    };
  }

  // Legacy cookie without DB sessionId cannot bypass GPS security
  if (gpsEnabled) {
    return { valid: false, reason: "gps_unverified", session: null };
  }

  return {
    valid: true,
    session: {
      ...session,
      tableNumber: tableRes.data.table_number,
      restaurantId: tableRes.data.restaurant_id,
    },
  };
}

/**
 * Reads and cryptographically verifies the customer's signed table session cookie,
 * confirms the table is active & token_version matches, and enforces persisted
 * GPS verification status when enabled on the restaurant.
 */
export async function getVerifiedTableSession(): Promise<TableSessionPayload | null> {
  const result = await inspectVerifiedTableSession();
  return result.valid ? result.session : null;
}
