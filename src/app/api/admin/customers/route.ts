import { NextResponse, type NextRequest } from "next/server";
import { AuthorizationError, requireStaffRole } from "@/lib/auth/session";
import { getAdminCustomersList } from "@/services/loyalty-server";

export async function GET(request: NextRequest) {
  try {
    const session = await requireStaffRole(["owner", "manager"]);
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q") || undefined;
    const rawFilter = searchParams.get("filter");
    const filter =
      rawFilter === "regular" || rawFilter === "new" || rawFilter === "consent"
        ? rawFilter
        : undefined;
    const page = Number(searchParams.get("page")) || 1;
    const limit = Number(searchParams.get("limit")) || 50;
    const isOwner = session.staff.role === "owner";

    const data = await getAdminCustomersList({
      restaurantId: session.staff.restaurant_id,
      query,
      filter,
      page,
      limit,
      isOwner,
    });

    return NextResponse.json(data);
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json(
      { error: (err as Error).message || "Failed to load customers" },
      { status: 500 },
    );
  }
}
