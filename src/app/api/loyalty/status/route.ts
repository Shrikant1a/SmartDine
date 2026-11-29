import { NextResponse, type NextRequest } from "next/server";
import { getCustomerLoyaltyProfile } from "@/services/loyalty-server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const phone = searchParams.get("phone");
    let restaurantId = searchParams.get("restaurantId");

    if (!phone) {
      return NextResponse.json(
        { error: "Phone parameter is required" },
        { status: 400 },
      );
    }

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

    const data = await getCustomerLoyaltyProfile(restaurantId, phone);
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || "Failed to fetch loyalty status" },
      { status: 500 },
    );
  }
}
