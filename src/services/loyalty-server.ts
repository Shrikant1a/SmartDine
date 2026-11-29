import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type {
  Customer,
  CustomerReward,
  Reward,
} from "@/types/database";

export function normalizePhone(rawPhone: string): string {
  const cleaned = rawPhone.trim().replace(/[^\d+]/g, "");
  if (cleaned.length === 10 && !cleaned.startsWith("+")) {
    return `+91 ${cleaned.slice(0, 5)} ${cleaned.slice(5)}`;
  }
  if (cleaned.startsWith("91") && cleaned.length === 12) {
    return `+91 ${cleaned.slice(2, 7)} ${cleaned.slice(7)}`;
  }
  if (cleaned.startsWith("+91") && cleaned.length === 13) {
    return `+91 ${cleaned.slice(3, 8)} ${cleaned.slice(8)}`;
  }
  return cleaned || rawPhone.trim();
}

export function maskPhone(phone: string): string {
  const p = phone.trim();
  if (p.length <= 6) return p;
  const start = p.slice(0, 6);
  const end = p.slice(-3);
  return `${start}****${end}`;
}

function generateRewardCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let part1 = "";
  let part2 = "";
  for (let i = 0; i < 4; i++) {
    part1 += chars.charAt(Math.floor(Math.random() * chars.length));
    part2 += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `RW-${part1}-${part2}`;
}

function pickWeightedReward(rewards: Reward[]): Reward {
  if (rewards.length === 0) {
    throw new Error("No active rewards available in catalog");
  }
  const totalWeight = rewards.reduce((sum, r) => sum + (r.weight || 10), 0);
  let random = Math.random() * totalWeight;
  for (const r of rewards) {
    random -= r.weight || 10;
    if (random <= 0) return r;
  }
  return rewards[0];
}

export async function recordLoyaltyStamp({
  restaurantId,
  customerPhone,
  customerName,
  billId,
}: {
  restaurantId: string;
  customerPhone: string;
  customerName?: string | null;
  billId?: string | null;
}) {
  const phone = normalizePhone(customerPhone);
  if (!phone) return null;

  const admin = createSupabaseAdminClient();
  const name = customerName?.trim() || "Guest Customer";

  // 1. Fetch or create customer (merging name, keeping history)
  const { data: existingCust } = await admin
    .from("customers")
    .select("*")
    .eq("restaurant_id", restaurantId)
    .eq("phone", phone)
    .maybeSingle();

  let customer: Customer;
  if (existingCust) {
    const { data: updated, error: updErr } = await admin
      .from("customers")
      .update({
        name: name !== "Guest Customer" ? name : existingCust.name,
        visits: (existingCust.visits ?? 0) + 1,
        last_visit: new Date().toISOString(),
      })
      .eq("id", existingCust.id)
      .select("*")
      .single();

    if (updErr || !updated) throw new Error("Failed to update customer visit");
    customer = updated as Customer;
  } else {
    const { data: created, error: createErr } = await admin
      .from("customers")
      .insert({
        restaurant_id: restaurantId,
        name,
        phone,
        visits: 1,
        last_visit: new Date().toISOString(),
        consent_marketing: true,
      })
      .select("*")
      .single();

    if (createErr || !created) throw new Error("Failed to create customer");
    customer = created as Customer;
  }

  // 2. Prevent duplicate stamp for the same bill
  if (billId) {
    const { data: existingStamp } = await admin
      .from("stamps")
      .select("id")
      .eq("customer_id", customer.id)
      .eq("bill_id", billId)
      .maybeSingle();

    if (existingStamp) {
      return { stampAdded: false, customer, newRewardCreated: false };
    }
  }

  // 3. Add stamp
  await admin.from("stamps").insert({
    customer_id: customer.id,
    bill_id: billId || null,
  });

  // 4. Count total stamps
  const { count: totalStampsCount } = await admin
    .from("stamps")
    .select("*", { count: "exact", head: true })
    .eq("customer_id", customer.id);

  const stampsCount = totalStampsCount ?? customer.visits;

  // 5. Check loyalty program
  const { data: program } = await admin
    .from("loyalty_programs")
    .select("*")
    .eq("restaurant_id", restaurantId)
    .eq("active", true)
    .maybeSingle();

  const stampsRequired = program?.stamps_required ?? 5;

  let newRewardCreated = false;
  let rewardAwarded: Reward | undefined;

  // Check milestone: every N stamps triggers a new scratch reward
  if (stampsCount > 0 && stampsCount % stampsRequired === 0) {
    const { data: activeRewards } = await admin
      .from("rewards")
      .select("*")
      .eq("restaurant_id", restaurantId)
      .eq("is_active", true);

    if (activeRewards && activeRewards.length > 0) {
      const picked = pickWeightedReward(activeRewards as Reward[]);
      const code = generateRewardCode();
      const expiresAt = new Date(
        Date.now() + (picked.valid_days || 30) * 86_400_000,
      ).toISOString();

      const { data: cr, error: crErr } = await admin
        .from("customer_rewards")
        .insert({
          customer_id: customer.id,
          reward_id: picked.id,
          reward_code: code,
          status: "unscratched",
          expires_at: expiresAt,
        })
        .select("*")
        .single();

      if (!crErr && cr) {
        newRewardCreated = true;
        rewardAwarded = picked;
      }
    }
  }

  return {
    stampAdded: true,
    newRewardCreated,
    reward: rewardAwarded,
    customer,
  };
}

export async function removeLoyaltyStamp(billId: string) {
  const admin = createSupabaseAdminClient();
  const { data: stamp } = await admin
    .from("stamps")
    .select("id, customer_id")
    .eq("bill_id", billId)
    .maybeSingle();

  if (stamp) {
    await admin.from("stamps").delete().eq("id", stamp.id);
    const { data: cust } = await admin
      .from("customers")
      .select("id, visits")
      .eq("id", stamp.customer_id)
      .maybeSingle();

    if (cust && cust.visits > 0) {
      await admin
        .from("customers")
        .update({ visits: cust.visits - 1 })
        .eq("id", cust.id);
    }
  }
}

export async function getCustomerLoyaltyProfile(
  restaurantId: string,
  rawPhone: string,
) {
  const phone = normalizePhone(rawPhone);
  const admin = createSupabaseAdminClient();

  const { data: customer } = await admin
    .from("customers")
    .select("*")
    .eq("restaurant_id", restaurantId)
    .eq("phone", phone)
    .maybeSingle();

  const { data: program } = await admin
    .from("loyalty_programs")
    .select("*")
    .eq("restaurant_id", restaurantId)
    .eq("active", true)
    .maybeSingle();

  const stampsRequired = program?.stamps_required ?? 5;

  if (!customer) {
    return {
      customer: null,
      totalStamps: 0,
      currentCycleStamps: 0,
      stampsRequired,
      rewards: [] as CustomerReward[],
      hasUnscratchedReward: false,
    };
  }

  const [{ count: totalStampsCount }, { data: customerRewardsData }] =
    await Promise.all([
      admin
        .from("stamps")
        .select("*", { count: "exact", head: true })
        .eq("customer_id", customer.id),
      admin
        .from("customer_rewards")
        .select("*, reward:rewards(*)")
        .eq("customer_id", customer.id)
        .order("created_at", { ascending: false }),
    ]);

  const totalStamps = totalStampsCount ?? customer.visits;
  const currentCycleStamps = totalStamps % stampsRequired;
  const rewards = (customerRewardsData ?? []) as CustomerReward[];
  const hasUnscratchedReward = rewards.some((r) => r.status === "unscratched");

  return {
    customer: customer as Customer,
    totalStamps,
    currentCycleStamps,
    stampsRequired,
    rewards,
    hasUnscratchedReward,
  };
}

export async function scratchCustomerReward(
  rewardId: string,
) {
  const admin = createSupabaseAdminClient();
  const { data: cr, error: fetchErr } = await admin
    .from("customer_rewards")
    .select("*, reward:rewards(*)")
    .eq("id", rewardId)
    .single();

  if (fetchErr || !cr) {
    throw new Error("Reward not found");
  }

  if (cr.status === "unscratched") {
    const { data: updated, error: updErr } = await admin
      .from("customer_rewards")
      .update({ status: "active" })
      .eq("id", rewardId)
      .select("*, reward:rewards(*)")
      .single();

    if (updErr || !updated) throw new Error("Failed to scratch reward");
    return updated as CustomerReward;
  }

  return cr as CustomerReward;
}

export async function redeemRewardByStaff({
  rewardCode,
  staffId,
  restaurantId,
}: {
  rewardCode: string;
  staffId: string;
  restaurantId: string;
}) {
  const admin = createSupabaseAdminClient();
  const code = rewardCode.trim().toUpperCase();

  const { data: cr, error: fetchErr } = await admin
    .from("customer_rewards")
    .select("*, reward:rewards(*), customer:customers(*)")
    .eq("reward_code", code)
    .maybeSingle();

  if (fetchErr || !cr) {
    throw new Error("Invalid reward code. Please check and try again.");
  }

  if (cr.reward?.restaurant_id !== restaurantId) {
    throw new Error("This reward does not belong to this restaurant.");
  }

  if (cr.status === "redeemed") {
    throw new Error(
      `Reward already redeemed on ${new Date(cr.redeemed_at).toLocaleString()}`,
    );
  }

  if (new Date(cr.expires_at) < new Date()) {
    await admin
      .from("customer_rewards")
      .update({ status: "expired" })
      .eq("id", cr.id);
    throw new Error("This reward has expired.");
  }

  const { data: updated, error: updErr } = await admin
    .from("customer_rewards")
    .update({
      status: "redeemed",
      redeemed_at: new Date().toISOString(),
      redeemed_by: staffId,
    })
    .eq("id", cr.id)
    .select("*, reward:rewards(*), customer:customers(*)")
    .single();

  if (updErr || !updated) {
    throw new Error("Failed to process reward redemption");
  }

  return updated as CustomerReward;
}

export async function getAdminCustomersList({
  restaurantId,
  query,
  filter,
  page = 1,
  limit = 50,
  isOwner = false,
}: {
  restaurantId: string;
  query?: string;
  filter?: "all" | "regular" | "new" | "consent";
  page?: number;
  limit?: number;
  isOwner?: boolean;
}) {
  const admin = createSupabaseAdminClient();
  let q = admin
    .from("customers")
    .select("*", { count: "exact" })
    .eq("restaurant_id", restaurantId)
    .order("last_visit", { ascending: false });

  if (query && query.trim()) {
    const term = query.trim();
    q = q.or(`name.ilike.%${term}%,phone.ilike.%${term}%`);
  }

  if (filter === "regular") {
    q = q.gte("visits", 3);
  } else if (filter === "new") {
    q = q.eq("visits", 1);
  } else if (filter === "consent") {
    q = q.eq("consent_marketing", true);
  }

  const from = (page - 1) * limit;
  const to = from + limit - 1;
  const { data, count, error } = await q.range(from, to);

  if (error) throw new Error(error.message);

  const customers = ((data ?? []) as Customer[]).map((c) => ({
    ...c,
    phone: isOwner ? c.phone : maskPhone(c.phone),
  }));

  return {
    customers,
    total: count ?? 0,
    page,
    limit,
  };
}

export async function exportCustomersCsv({
  restaurantId,
  isOwner = false,
}: {
  restaurantId: string;
  isOwner?: boolean;
}) {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("customers")
    .select("*")
    .eq("restaurant_id", restaurantId)
    .order("visits", { ascending: false });

  if (error) throw new Error(error.message);
  const rows = (data ?? []) as Customer[];

  function escapeCsv(val: unknown): string {
    if (val === null || val === undefined) return "";
    let str = String(val);
    // Formula injection mitigation
    if (/^[=+\-@\t\r]/.test(str)) {
      str = `'${str}`;
    }
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }

  const headers = [
    "Customer ID",
    "Name",
    "Phone Number",
    "Total Visits",
    "Last Visit",
    "Marketing Consent",
    "Created Date",
  ];

  const lines = [headers.join(",")];
  for (const c of rows) {
    const phone = isOwner ? c.phone : maskPhone(c.phone);
    lines.push(
      [
        escapeCsv(c.id),
        escapeCsv(c.name),
        escapeCsv(phone),
        escapeCsv(c.visits),
        escapeCsv(new Date(c.last_visit).toLocaleDateString()),
        escapeCsv(c.consent_marketing ? "Yes" : "No"),
        escapeCsv(new Date(c.created_at).toLocaleDateString()),
      ].join(","),
    );
  }

  return lines.join("\r\n");
}
