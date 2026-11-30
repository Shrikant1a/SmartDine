import { Suspense } from "react";
import Link from "next/link";
import { ChefHat, ClipboardCheck, LayoutDashboard, UserCheck } from "lucide-react";
import { RestivoLogo } from "@/components/shared/RestivoLogo";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LoginForm } from "@/components/shared/LoginForm";

interface PortalMeta {
  type: "kitchen" | "waiter" | "admin" | "staff";
  title: string;
  subtitle: string;
  badge: string;
  badgeColor: string;
  emailLabel: string;
  emailPlaceholder: string;
  buttonText: string;
  icon: typeof ChefHat;
}

function getPortalMeta(target?: string): PortalMeta {
  const t = (target || "").toLowerCase();

  if (t.includes("kitchen")) {
    return {
      type: "kitchen",
      title: "Kitchen Display Sign In",
      subtitle: "Sign in with your kitchen staff credentials to view and manage live cooking tickets.",
      badge: "Kitchen Display (KDS)",
      badgeColor: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20",
      emailLabel: "Kitchen Staff Email",
      emailPlaceholder: "kitchen@restivo.app",
      buttonText: "Sign In to Kitchen Display",
      icon: ChefHat,
    };
  }

  if (t.includes("waiter")) {
    return {
      type: "waiter",
      title: "Waiter Portal Sign In",
      subtitle: "Sign in with your waiter credentials to handle customer calls and table assistance.",
      badge: "Waiter Portal",
      badgeColor: "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20",
      emailLabel: "Waiter Staff Email",
      emailPlaceholder: "waiter@restivo.app",
      buttonText: "Sign In to Waiter Portal",
      icon: ClipboardCheck,
    };
  }

  if (t.includes("admin") || t.includes("owner")) {
    return {
      type: "admin",
      title: "Owner & Admin Sign In",
      subtitle: "Sign in with your owner or manager credentials to control complete restaurant operations.",
      badge: "Owner & Admin Console",
      badgeColor: "bg-teal-500/10 text-teal-700 dark:text-teal-400 border-teal-500/20",
      emailLabel: "Owner / Admin Email",
      emailPlaceholder: "owner@restivo.app",
      buttonText: "Sign In to Admin Dashboard",
      icon: LayoutDashboard,
    };
  }

  return {
    type: "staff",
    title: "Restivo Staff Sign In",
    subtitle: "Sign in with your assigned Owner, Manager, Kitchen, or Waiter credentials.",
    badge: "Staff Sign In",
    badgeColor: "bg-slate-500/10 text-slate-700 dark:text-slate-400 border-slate-500/20",
    emailLabel: "Staff Email",
    emailPlaceholder: "staff@restivo.app",
    buttonText: "Sign In to Portal",
    icon: UserCheck,
  };
}

async function LoginCard({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string; portal?: string }>;
}) {
  const params = await searchParams;
  const redirectTarget = params.redirect || (params.portal ? `/${params.portal}` : undefined);
  const meta = getPortalMeta(params.portal || params.redirect);
  const Icon = meta.icon;

  return (
    <Card className="w-full max-w-md shadow-sm">
      <CardHeader className="space-y-3 text-center">
        <div className="flex justify-center">
          <RestivoLogo size="lg" showTagline={true} />
        </div>

        <div className="space-y-2 pt-1">
          <div className="flex justify-center">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.badgeColor}`}
            >
              <Icon className="h-3 w-3" />
              {meta.badge}
            </span>
          </div>
          <CardTitle className="text-xl font-bold">{meta.title}</CardTitle>
          <CardDescription className="text-xs leading-relaxed max-w-xs mx-auto">
            {meta.subtitle}
          </CardDescription>
        </div>

        {/* Quick Portal Switcher */}
        <div className="flex items-center justify-center gap-1.5 pt-2 border-t border-border/50">
          <span className="text-[10px] text-muted-foreground mr-1">Switch:</span>
          <Link
            href="/login?redirect=/admin"
            className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors ${
              meta.type === "admin"
                ? "bg-teal-600 text-white shadow-xs"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            Owner
          </Link>
          <Link
            href="/login?redirect=/kitchen"
            className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors ${
              meta.type === "kitchen"
                ? "bg-emerald-600 text-white shadow-xs"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            Kitchen
          </Link>
          <Link
            href="/login?redirect=/waiter"
            className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors ${
              meta.type === "waiter"
                ? "bg-purple-600 text-white shadow-xs"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            Waiter
          </Link>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <LoginForm
          redirectTarget={redirectTarget}
          emailLabel={meta.emailLabel}
          emailPlaceholder={meta.emailPlaceholder}
          buttonText={meta.buttonText}
        />
        <div className="flex items-center justify-between border-t pt-4 text-xs text-muted-foreground">
          <Link href="/" className="hover:text-foreground">
            ← Back to home
          </Link>
          <Link href="/bootstrap" className="hover:text-foreground">
            First-time owner setup
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string; portal?: string }>;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/30 p-4">
      <Suspense fallback={<div className="h-96 w-full max-w-md animate-pulse rounded-2xl bg-card" />}>
        <LoginCard searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
