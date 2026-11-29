import { NextResponse, type NextRequest } from "next/server";
import { scratchCustomerReward } from "@/services/loyalty-server";
import { uuidSchema } from "@/lib/validation/common";

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const parsed = uuidSchema.safeParse(id);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid reward ID" }, { status: 400 });
    }

    const updated = await scratchCustomerReward(parsed.data);
    return NextResponse.json({ ok: true, reward: updated });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || "Failed to scratch reward" },
      { status: 500 },
    );
  }
}
