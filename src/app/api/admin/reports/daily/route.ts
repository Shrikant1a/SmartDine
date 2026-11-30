import { NextResponse } from "next/server";
import { AuthorizationError, requireApiStaffPermission } from "@/lib/auth/session";
import { getAdminDailySummaryCsv } from "@/services/admin-server";

export async function GET(_request: Request) {
  try {
    const session = await requireApiStaffPermission("reports:view");
    const csv = await getAdminDailySummaryCsv(session.staff.restaurant_id);
    const dateStamp = new Date().toISOString().slice(0, 10);

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="smartdine-daily-report-${dateStamp}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    if (err && typeof err === "object" && "digest" in err) {
      throw err;
    }
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error("[api/admin/reports/daily GET] Error:", err);
    return NextResponse.json(
      { error: "Failed to generate daily summary report" },
      { status: 500 },
    );
  }
}
