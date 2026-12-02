import { Suspense } from "react";
import { QrCode } from "lucide-react";
import { qrTokenParamSchema } from "@/lib/validation/common";
import {
  getCustomerMenuCatalog,
  resolveTableByRawToken,
} from "@/services/customer-menu";
import { CustomerMenuView } from "@/components/customer/CustomerMenuView";
import { CustomerMenuLoadingFallback } from "@/components/customer/CustomerMenuLoadingFallback";
import { ErrorState } from "@/components/shared/ErrorState";
import { EmptyState } from "@/components/shared/EmptyState";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { inspectVerifiedTableSession } from "@/lib/security/table-session";

async function TableMenuLoader({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const parsed = qrTokenParamSchema.safeParse(token);

  if (!parsed.success) {
    return (
      <ErrorState
        title="Invalid table QR code"
        description="This QR link appears malformed. Please scan the QR code placed on your table again or ask a staff member."
      />
    );
  }

  let table = null;
  let catalog = null;
  try {
    [table, catalog] = await Promise.all([
      resolveTableByRawToken(parsed.data),
      getCustomerMenuCatalog(),
    ]);
  } catch {
    return (
      <ErrorState
        title="Menu temporarily unavailable"
        description="We could not connect to the restaurant menu right now. Please try again in a moment."
      />
    );
  }

  if (!table) {
    return (
      <EmptyState
        icon={QrCode}
        title="Table QR code not active"
        description="This table QR code is invalid, disabled, or has been regenerated. Please scan the latest QR stand on your table."
      />
    );
  }

  if (!catalog) {
    return (
      <EmptyState
        icon={QrCode}
        title="Menu not configured yet"
        description="The restaurant menu has not been published yet. Please notify your waiter."
      />
    );
  }

  const admin = createSupabaseAdminClient();
  const [restSecurityRes, sessionCheck] = await Promise.all([
    admin
      .from("restaurants")
      .select("gps_verification_enabled")
      .eq("id", table.restaurant_id)
      .maybeSingle(),
    inspectVerifiedTableSession(),
  ]);

  const gpsVerificationEnabled = Boolean(
    restSecurityRes.data?.gps_verification_enabled,
  );
  const initialLocationVerified =
    !gpsVerificationEnabled ||
    (sessionCheck.valid &&
      sessionCheck.session?.tableId === table.id &&
      sessionCheck.session?.tokenVersion === table.token_version);

  return (
    <CustomerMenuView
      qrToken={parsed.data}
      table={table}
      catalog={catalog}
      gpsVerificationEnabled={gpsVerificationEnabled}
      initialLocationVerified={initialLocationVerified}
    />
  );
}

export default function CustomerMenuByTokenPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return (
    <Suspense fallback={<CustomerMenuLoadingFallback />}>
      <TableMenuLoader params={params} />
    </Suspense>
  );
}
