import { NextResponse } from "next/server";
import { AuthorizationError, requireStaffRole } from "@/lib/auth/session";
import { getAdminOrdersData } from "@/services/admin-server";

export async function GET(_request: Request) {
  try {
    const session = await requireStaffRole(["owner", "manager"]);
    const orders = await getAdminOrdersData(session.staff.restaurant_id);
    return NextResponse.json({ ok: true, orders });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to load orders" }, { status: 500 });
  }
}
