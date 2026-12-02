import "server-only";
import crypto from "node:crypto";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getServerEnv } from "@/lib/env-server";
import { hashQrToken } from "@/lib/security/qr";
import type { LocationSecurityEventType } from "@/types/database";

export async function logLocationSecurityEvent(params: {
  restaurantId: string;
  tableId?: string | null;
  tableNumber?: string | null;
  eventType: LocationSecurityEventType;
  distanceMeters?: number | null;
  accuracyMeters?: number | null;
  configuredRadiusMeters?: number | null;
  details?: string | null;
}) {
  try {
    const admin = createSupabaseAdminClient();
    await admin.from("location_security_logs").insert({
      restaurant_id: params.restaurantId,
      table_id: params.tableId ?? null,
      table_number: params.tableNumber ?? null,
      event_type: params.eventType,
      distance_meters: params.distanceMeters ?? null,
      accuracy_meters: params.accuracyMeters ?? null,
      configured_radius_meters: params.configuredRadiusMeters ?? null,
      details: params.details ?? null,
    });
  } catch (err) {
    console.error("[location-security] Failed to log event:", err);
  }
}

export async function createTableSessionRecord(params: {
  restaurantId: string;
  tableId: string;
  tokenVersion: number;
  verificationStatus: "verified" | "bypassed_disabled";
  distanceMeters?: number | null;
  accuracyMeters?: number | null;
  sessionExpiryMinutes: number;
}): Promise<{
  sessionId: string;
  expiresAt: string;
  ttlSeconds: number;
}> {
  const admin = createSupabaseAdminClient();
  const env = getServerEnv();
  const rawSecret = crypto.randomBytes(32).toString("base64url");
  const sessionTokenHash = hashQrToken(rawSecret, env.TABLE_SESSION_SECRET);
  const ttlSeconds = Math.max(5, params.sessionExpiryMinutes) * 60;
  const expiresAt = new Date(Date.now() + ttlSeconds * 1000).toISOString();

  const { data, error } = await admin
    .from("table_sessions")
    .insert({
      restaurant_id: params.restaurantId,
      table_id: params.tableId,
      token_version: params.tokenVersion,
      session_token_hash: sessionTokenHash,
      verification_status: params.verificationStatus,
      session_status: "active",
      distance_meters: params.distanceMeters ?? null,
      accuracy_meters: params.accuracyMeters ?? null,
      expires_at: expiresAt,
    })
    .select("id, expires_at")
    .single();

  if (error || !data) {
    throw new Error("Could not create verified table session");
  }

  return {
    sessionId: data.id,
    expiresAt: data.expires_at,
    ttlSeconds,
  };
}

export async function revokeTableSessionById(sessionId: string): Promise<void> {
  try {
    const admin = createSupabaseAdminClient();
    await admin
      .from("table_sessions")
      .update({ session_status: "revoked", verification_status: "revoked" })
      .eq("id", sessionId);
  } catch {
    // ignore cleanup error
  }
}
