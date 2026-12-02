import { Suspense } from "react";
import { requireStaffRole } from "@/lib/auth/session";
import { getAdminOverviewData } from "@/services/admin-server";
import { PageShellSkeleton } from "@/components/shared/PageShellSkeleton";
import { AdminOverviewClient } from "@/components/dashboard/AdminOverviewClient";
import { SecurityMonitoringCard } from "@/components/dashboard/SecurityMonitoringCard";

async function OverviewContent() {
  const session = await requireStaffRole(["owner", "manager"]);
  const analytics = await getAdminOverviewData(session.staff.restaurant_id);

  return (
    <div className="space-y-6">
      <AdminOverviewClient analytics={analytics} />
      <SecurityMonitoringCard />
    </div>
  );
}

export default function AdminOverviewPage() {
  return (
    <Suspense fallback={<PageShellSkeleton />}>
      <OverviewContent />
    </Suspense>
  );
}
