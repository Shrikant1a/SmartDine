import { type NextRequest } from "next/server";
import { inspectVerifiedTableSession } from "@/lib/security/table-session";
import { revokeTableSessionById } from "@/lib/security/location-sessions";
import { POST as verifyLocationPost } from "@/app/api/security/verify-location/route";

/**
 * Refreshes an active or expired table session by revoking any previous
 * session ID in the cookie and performing fresh server-side GPS verification.
 */
export async function POST(request: NextRequest) {
  const existing = await inspectVerifiedTableSession();
  if (existing.session?.sessionId) {
    await revokeTableSessionById(existing.session.sessionId);
  }
  return verifyLocationPost(request);
}
