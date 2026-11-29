import { NextResponse, type NextRequest } from "next/server";
import { AuthorizationError, requireStaffRole } from "@/lib/auth/session";
import { redeemRewardByStaff } from "@/services/loyalty-server";

export async function POST(request: NextRequest) {
  try {
    const session = await requireStaffRole(["owner", "manager", "waiter"]);
    const body = await request.json().catch(() => null);

    if (!body || !body.rewardCode) {
      return NextResponse.json(
        { error: "Reward code is required" },
        { status: 400 },
      );
    }

    const redeemed = await redeemRewardByStaff({
      rewardCode: body.rewardCode,
      staffId: session.staff.id,
      restaurantId: session.staff.restaurant_id,
    });

    return NextResponse.json({ ok: true, reward: redeemed });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json(
      { error: (err as Error).message || "Failed to redeem reward" },
      { status: 400 },
    );
  }
}
