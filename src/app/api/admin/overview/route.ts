import { NextResponse } from "next/server";
import { AuthorizationError, requireStaffRole } from "@/lib/auth/session";
import { getAdminOverviewData } from "@/services/admin-server";

export async function GET(_request: Request) {
  try {
    const session = await requireStaffRole(["owner", "manager"]);
    const analytics = await getAdminOverviewData(session.staff.restaurant_id);
    return NextResponse.json({ ok: true, analytics });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to load overview data" }, { status: 500 });
  }
}
