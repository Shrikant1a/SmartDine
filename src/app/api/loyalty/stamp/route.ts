import { NextResponse, type NextRequest } from "next/server";
import { recordLoyaltyStamp } from "@/services/loyalty-server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || !body.phone) {
      return NextResponse.json(
        { error: "Phone number is required" },
        { status: 400 },
      );
    }

    let restaurantId = body.restaurantId;
    if (!restaurantId) {
      const admin = createSupabaseAdminClient();
      const { data: rest } = await admin.from("restaurants").select("id").limit(1).maybeSingle();
      if (rest) restaurantId = rest.id;
    }

    if (!restaurantId) {
      return NextResponse.json(
        { error: "Restaurant not found" },
        { status: 404 },
      );
    }

    const result = await recordLoyaltyStamp({
      restaurantId,
      customerPhone: body.phone,
      customerName: body.name,
      billId: body.billId,
    });

    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || "Failed to record stamp" },
      { status: 500 },
    );
  }
}
