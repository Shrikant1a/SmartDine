import { Suspense } from "react";
import { requireStaffRole } from "@/lib/auth/session";
import { getAdminCustomersList } from "@/services/loyalty-server";
import { CustomersManager } from "@/components/dashboard/CustomersManager";
import { PageShellSkeleton } from "@/components/shared/PageShellSkeleton";

async function CustomersContent() {
  const session = await requireStaffRole(["owner", "manager"]);
  const isOwner = session.staff.role === "owner";
  const { customers, total } = await getAdminCustomersList({
    restaurantId: session.staff.restaurant_id,
    page: 1,
    limit: 50,
    isOwner,
  });

  return (
    <CustomersManager
      initialCustomers={customers}
      totalCustomers={total}
      isOwner={isOwner}
    />
  );
}

export default function AdminCustomersPage() {
  return (
    <Suspense fallback={<PageShellSkeleton />}>
      <CustomersContent />
    </Suspense>
  );
}
