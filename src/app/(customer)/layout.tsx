import { Suspense } from "react";
import { CustomerHeader } from "@/components/layout/CustomerHeader";
import { PersistentCustomerBottomNav } from "@/components/customer/PersistentCustomerBottomNav";
import { Footer } from "@/components/layout/Footer";
import { getCustomerMenuCatalog } from "@/services/customer-menu";

export default async function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let restaurantName = "Shri Hotel";
  let logoUrl: string | null = null;

  try {
    const catalog = await getCustomerMenuCatalog();
    if (catalog?.restaurant?.name) {
      restaurantName = catalog.restaurant.name;
      logoUrl = catalog.restaurant.logo_url ?? null;
    }
  } catch {
    // fallback
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <CustomerHeader restaurantName={restaurantName} logoUrl={logoUrl} />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pt-6 pb-24 sm:pb-28">
        {children}
      </main>
      <Footer hasBottomNav />
      <Suspense fallback={null}>
        <PersistentCustomerBottomNav />
      </Suspense>
    </div>
  );
}
