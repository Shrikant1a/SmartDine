import { Suspense } from "react";
import { RestivoLogo } from "@/components/shared/RestivoLogo";
import { requireStaffRole } from "@/lib/auth/session";
import { PageShellSkeleton } from "@/components/shared/PageShellSkeleton";
import { RoleBadge } from "@/components/shared/RoleBadge";
import { StaffSignOutButton } from "@/components/shared/StaffSignOutButton";

async function WaiterGuard({ children }: { children: React.ReactNode }) {
  const session = await requireStaffRole(["owner", "manager", "waiter"]);

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <header className="border-b bg-card px-4 py-3 sm:px-5">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
            <RestivoLogo size="sm" variant="teal" showWordmark={false} />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <h1 className="truncate text-sm font-semibold leading-tight sm:text-base">
                  Restivo Waiter Portal
                </h1>
                <span className="rounded bg-blue-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-blue-600 dark:text-blue-400">
                  Waiter
                </span>
                <RoleBadge role={session.staff.role} />
              </div>
              <p className="truncate text-xs text-muted-foreground">
                {session.staff.name}
              </p>
            </div>
          </div>
          <div className="shrink-0">
            <StaffSignOutButton />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl p-4 sm:p-5">{children}</main>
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
