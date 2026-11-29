import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getServerEnv } from "@/lib/env-server";

let cachedAdminClient: SupabaseClient | null = null;

/**
 * Privileged Supabase Admin client using SUPABASE_SERVICE_ROLE_KEY.
 * Cached as a module-level singleton to avoid repeated client allocations,
 * unnecessary overhead, and duplicate connection pool setups.
 * Strictly server-only. Only invoke after explicit RBAC or signed session verification.
 */
export function createSupabaseAdminClient(): SupabaseClient {
  if (cachedAdminClient) {
    return cachedAdminClient;
  }
  const env = getServerEnv();
  cachedAdminClient = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
  return cachedAdminClient;
}
