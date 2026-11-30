import { Suspense } from "react";
import Link from "next/link";
import { RestivoLogo } from "@/components/shared/RestivoLogo";
import { requireStaffRole } from "@/lib/auth/session";
import { PageShellSkeleton } from "@/components/shared/PageShellSkeleton";
import { RoleBadge } from "@/components/shared/RoleBadge";
import { StaffSignOutButton } from "@/components/shared/StaffSignOutButton";
import { AdminSidebarNav } from "@/components/dashboard/AdminSidebarNav";
import { AdminMobileDrawer } from "@/components/dashboard/AdminMobileDrawer";
import { AdminLiveAlertListener } from "@/components/dashboard/AdminLiveAlertListener";
import { AdminNotificationBell } from "@/components/dashboard/AdminNotificationBell";
import { AdminHeaderTitle } from "@/components/dashboard/AdminHeaderTitle";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { Footer } from "@/components/layout/Footer";

async function AdminGuard({ children }: { children: React.ReactNode }) {
  const session = await requireStaffRole(["owner", "manager"]);

  return (
    <div className="flex min-h-screen bg-muted/20">
      <aside className="hidden w-64 shrink-0 border-r bg-card md:flex md:flex-col">
        <div className="flex h-16 items-center gap-2.5 border-b px-5">
          <Link href="/admin" className="flex items-center gap-2">
            <RestivoLogo size="sm" showWordmark={true} />
            <span className="rounded bg-teal-500/10 px-1.5 py-0.5 text-[10px] font-bold text-teal-700 dark:text-teal-400">
              Admin
            </span>
          </Link>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          <AdminSidebarNav role={session.staff.role} />
        </div>
        <div className="border-t p-4 text-xs">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="truncate">
              <p className="truncate font-medium text-foreground">{session.staff.name}</p>
              <p className="truncate text-muted-foreground">{session.email}</p>
            </div>
            <RoleBadge role={session.staff.role} />
          </div>
          <StaffSignOutButton />
        </div>
      </aside>

      <div className="flex flex-1 flex-col min-w-0">
        {/* Desktop Top Header Bar with Live Alert Sound Controller */}
        <header className="hidden h-14 items-center justify-between border-b bg-card px-6 md:flex">
          <div className="flex items-center gap-2">
            <AdminHeaderTitle />
          </div>
          <div className="flex items-center gap-2.5">
            <AdminNotificationBell restaurantId={session.staff.restaurant_id} />
            <ThemeToggle variant="pill" />
            <LanguageSwitcher variant="pill" />
            <AdminLiveAlertListener restaurantId={session.staff.restaurant_id} />
          </div>
        </header>

        {/* Mobile Header with Hamburger Drawer Trigger */}
        <header className="border-b bg-card md:hidden">
          <div className="flex h-14 items-center justify-between px-3">
            <div className="flex items-center gap-2.5">
              <AdminMobileDrawer
                role={session.staff.role}
                staffName={session.staff.name}
                email={session.email}
              />
              <Link href="/admin" className="flex items-center gap-1.5">
                <RestivoLogo size="xs" showWordmark={true} />
                <span className="rounded bg-teal-500/10 px-1.5 py-0.5 text-[10px] font-bold text-teal-700 dark:text-teal-400">
                  Admin
                </span>
              </Link>
            </div>
            <div className="flex items-center gap-1.5">
              <AdminNotificationBell restaurantId={session.staff.restaurant_id} />
              <AdminLiveAlertListener restaurantId={session.staff.restaurant_id} />
            </div>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6">{children}</main>
        <Footer className="border-t bg-card" />
      </div>
    </div>
  );
}

export default function OwnerAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<PageShellSkeleton />}>
      <AdminGuard>{children}</AdminGuard>
    </Suspense>
  );
}
