import { Suspense } from "react";
import { RestivoLogo } from "@/components/shared/RestivoLogo";
import { requireStaffRole } from "@/lib/auth/session";
import { PageShellSkeleton } from "@/components/shared/PageShellSkeleton";
import { RoleBadge } from "@/components/shared/RoleBadge";
import { StaffSignOutButton } from "@/components/shared/StaffSignOutButton";

async function KitchenGuard({ children }: { children: React.ReactNode }) {
  const session = await requireStaffRole(["owner", "manager", "kitchen"]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      <header className="border-b border-slate-800 bg-slate-900/80 px-6 py-3">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-3">
            <RestivoLogo size="sm" variant="teal" showWordmark={false} />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-semibold leading-tight text-white">
                  Restivo Kitchen Display
                </h1>
                <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
                  KDS
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Signed in as {session.staff.name}
              </p>
            </div>
            <RoleBadge role={session.staff.role} />
          </div>
          <StaffSignOutButton />
        </div>
      </header>
      <main className="mx-auto max-w-7xl p-6">{children}</main>
    </div>
  );
}

export default function KitchenLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<PageShellSkeleton />}>
      <KitchenGuard>{children}</KitchenGuard>
    </Suspense>
  );
}
