import { CustomerHeader } from "@/components/layout/CustomerHeader";

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background">
      <CustomerHeader />
      <main className="mx-auto max-w-3xl px-4 py-6">{children}</main>
    </div>
  );
}
