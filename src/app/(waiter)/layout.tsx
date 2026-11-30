import { Suspense } from "react";
import { RestivoLogo } from "@/components/shared/RestivoLogo";
import { requireStaffRole } from "@/lib/auth/session";
import { PageShellSkeleton } from "@/components/shared/PageShellSkeleton";
import { RoleBadge } from "@/components/shared/RoleBadge";
import { StaffSignOutButton } from "@/components/shared/StaffSignOutButton";

async function WaiterGuard({ children }: { children: React.ReactNode }) {
  const session = await requireStaffRole(["owner", "manager", "waiter"]);

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card px-5 py-3">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <div className="flex items-center gap-3">
            <RestivoLogo size="sm" variant="teal" showWordmark={false} />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-semibold leading-tight">
                  Restivo Waiter Portal
                </h1>
                <span className="rounded bg-blue-500/10 px-2 py-0.5 text-[10px] font-semibold text-blue-600 dark:text-blue-400">
                  Waiter
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                {session.staff.name}
              </p>
            </div>
            <RoleBadge role={session.staff.role} />
          </div>
          <StaffSignOutButton />
        </div>
      </header>
      <main className="mx-auto max-w-5xl p-5">{children}</main>
    </div>
  );
}

export default function WaiterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<PageShellSkeleton />}>
      <WaiterGuard>{children}</WaiterGuard>
    </Suspense>
  );
}
