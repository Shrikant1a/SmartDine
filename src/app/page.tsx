import { Suspense } from "react";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { HomeClientView } from "@/components/home/HomeClientView";

async function HomeContent() {
  const admin = createSupabaseAdminClient();
  const { data: restaurant } = await admin
    .from("restaurants")
    .select("name, slug, logo_url, description, address, phone, is_open")
    .limit(1)
    .maybeSingle();

  return <HomeClientView restaurant={restaurant} />;
}

export default function HomePage() {
  return (
    <Suspense fallback={<HomeClientView restaurant={null} />}>
      <HomeContent />
    </Suspense>
  );
}
