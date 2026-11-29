import { NextResponse, type NextRequest } from "next/server";
import { AuthorizationError, requireApiStaffPermission, requireStaffRole } from "@/lib/auth/session";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { uuidSchema } from "@/lib/validation/common";
import { tableUpdateSchema } from "@/lib/validation/admin";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const parsedId = uuidSchema.safeParse(id);
    if (!parsedId.success) {
      return NextResponse.json({ error: "Invalid table ID" }, { status: 400 });
    }

    const body = await request.json().catch(() => null);
    const parsed = tableUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid table update" },
        { status: 400 },
      );
    }

    const isConfigUpdate =
      parsed.data.tableNumber !== undefined ||
      parsed.data.label !== undefined ||
      parsed.data.capacity !== undefined ||
      parsed.data.isActive !== undefined;

    const session = isConfigUpdate
      ? await requireApiStaffPermission("tables:manage")
      : await requireStaffRole(["owner", "manager", "waiter"]);

    const updates: Record<string, unknown> = {};
    if (parsed.data.tableNumber !== undefined)
      updates.table_number = parsed.data.tableNumber;
    if (parsed.data.label !== undefined) updates.label = parsed.data.label || null;
    if (parsed.data.capacity !== undefined) updates.capacity = parsed.data.capacity;
    if (parsed.data.status !== undefined) updates.status = parsed.data.status;
    if (parsed.data.isActive !== undefined) updates.is_active = parsed.data.isActive;

    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from("restaurant_tables")
      .update(updates)
      .eq("id", parsedId.data)
      .eq("restaurant_id", session.staff.restaurant_id)
      .select(
        "id, restaurant_id, table_number, label, capacity, token_version, status, assigned_waiter_id, is_active, created_at, updated_at",
      )
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message ?? "Table not found" },
        { status: 404 },
      );
    }

    return NextResponse.json({ ok: true, table: data });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to update table" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireApiStaffPermission("tables:manage");
    const { id } = await context.params;
    const parsedId = uuidSchema.safeParse(id);
    if (!parsedId.success) {
      return NextResponse.json({ error: "Invalid table ID" }, { status: 400 });
    }

    const admin = createSupabaseAdminClient();

    // 1. Check for active orders
    const { data: activeOrders, error: activeErr } = await admin
      .from("orders")
      .select("id")
      .eq("table_id", parsedId.data)
      .in("status", ["new", "preparing", "ready"])
      .limit(1);

    if (activeErr) {
      return NextResponse.json({ error: activeErr.message }, { status: 500 });
    }

    if (activeOrders && activeOrders.length > 0) {
      return NextResponse.json(
        { error: "Cannot delete table with active orders in kitchen/service" },
        { status: 400 },
      );
    }

    // 2. Attempt hard delete
    const { error: deleteError } = await admin
      .from("restaurant_tables")
      .delete()
      .eq("id", parsedId.data)
      .eq("restaurant_id", session.staff.restaurant_id);

    if (deleteError) {
      if (deleteError.code === "23503" || deleteError.message?.includes("foreign key")) {
        return NextResponse.json(
          {
            error:
              "Cannot delete table with existing order history. You can use 'Disable' to deactivate it.",
          },
          { status: 409 },
        );
      }
      return NextResponse.json({ error: deleteError.message }, { status: 500 });
    }

    // 3. Log audit
    await admin.from("audit_logs").insert({
      restaurant_id: session.staff.restaurant_id,
      staff_id: session.staff.id,
      actor_role: session.staff.role,
      action: "table.delete",
      entity_type: "restaurant_table",
      entity_id: parsedId.data,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Failed to delete table" }, { status: 500 });
  }
}
