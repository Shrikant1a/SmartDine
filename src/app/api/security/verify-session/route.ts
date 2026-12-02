import { NextResponse, type NextRequest } from "next/server";
import { inspectVerifiedTableSession } from "@/lib/security/table-session";
import { resolveTableByRawToken } from "@/services/customer-menu";
import { TABLE_SESSION_COOKIE_NAME } from "@/lib/security/qr";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => ({}))) as { token?: string };
    const result = await inspectVerifiedTableSession();

    if (!result.valid || !result.session) {
      const response = NextResponse.json(
        {
          valid: false,
          reason: result.reason ?? "missing",
          error:
            result.reason === "session_expired"
              ? "Your ordering session has expired."
              : "Table location verification required.",
        },
        { status: 401 },
      );

      if (
        result.reason === "session_expired" ||
        result.reason === "session_revoked" ||
        result.reason === "token_rotated" ||
        result.reason === "invalid_signature"
      ) {
        response.cookies.delete(TABLE_SESSION_COOKIE_NAME);
      }

      return response;
    }

    // If QR token is provided, ensure session strictly belongs to that scanned table
    if (typeof body.token === "string" && body.token.trim().length > 0) {
      const table = await resolveTableByRawToken(body.token.trim());
      if (!table) {
        return NextResponse.json(
          {
            valid: false,
            reason: "invalid_qr",
            error: "Invalid or inactive QR code.",
          },
          { status: 404 },
        );
      }
      if (
        table.id !== result.session.tableId ||
        table.token_version !== result.session.tokenVersion
      ) {
        return NextResponse.json(
          {
            valid: false,
            reason: "table_mismatch",
            error: "Session belongs to a different table. Please verify this table.",
          },
          { status: 403 },
        );
      }
    }

    return NextResponse.json({
      valid: true,
      expiresAt: result.expiresAt ?? null,
      session: {
        tableId: result.session.tableId,
        restaurantId: result.session.restaurantId,
        tableNumber: result.session.tableNumber,
        gpsVerified: Boolean(result.session.gpsVerified),
      },
    });
  } catch (err) {
    console.error("[api/security/verify-session] Error:", err);
    return NextResponse.json(
      { valid: false, error: "Could not verify session." },
      { status: 500 },
    );
  }
}
