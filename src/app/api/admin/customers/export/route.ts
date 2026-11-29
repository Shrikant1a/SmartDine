import { NextResponse } from "next/server";
import { AuthorizationError, requireStaffRole } from "@/lib/auth/session";
import { exportCustomersCsv } from "@/services/loyalty-server";

export async function GET(_request: Request) {
  try {
    const session = await requireStaffRole(["owner", "manager"]);
    const isOwner = session.staff.role === "owner";
    const csvContent = await exportCustomersCsv({
      restaurantId: session.staff.restaurant_id,
      isOwner,
    });

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="smartdine-customers-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json(
      { error: (err as Error).message || "Failed to export customer CSV" },
      { status: 500 },
    );
  }
}
