-- ============================================================================
-- Restivo / SmartDine Migration 0008: Printed QR + GPS Location Security
-- ============================================================================

-- 1. Add GPS Location Security configuration columns to public.restaurants
ALTER TABLE public.restaurants
  ADD COLUMN IF NOT EXISTS latitude DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS longitude DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS allowed_radius_meters INTEGER NOT NULL DEFAULT 50
    CHECK (allowed_radius_meters BETWEEN 10 AND 5000),
  ADD COLUMN IF NOT EXISTS max_gps_accuracy_meters INTEGER NOT NULL DEFAULT 30
    CHECK (max_gps_accuracy_meters BETWEEN 5 AND 500),
  ADD COLUMN IF NOT EXISTS session_expiry_minutes INTEGER NOT NULL DEFAULT 30
    CHECK (session_expiry_minutes BETWEEN 5 AND 480),
  ADD COLUMN IF NOT EXISTS gps_verification_enabled BOOLEAN NOT NULL DEFAULT false;

-- 2. Create temporary verified table_sessions table
CREATE TABLE IF NOT EXISTS public.table_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  table_id UUID NOT NULL REFERENCES public.restaurant_tables(id) ON DELETE CASCADE,
  token_version INTEGER NOT NULL,
  session_token_hash TEXT NOT NULL UNIQUE,
  verification_status TEXT NOT NULL
    CHECK (verification_status IN ('verified', 'bypassed_disabled', 'revoked', 'expired')),
  session_status TEXT NOT NULL DEFAULT 'active'
    CHECK (session_status IN ('active', 'expired', 'revoked')),
  distance_meters DOUBLE PRECISION,
  accuracy_meters DOUBLE PRECISION,
  expires_at TIMESTAMPTZ NOT NULL,
  last_verified_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_table_sessions_lookup
  ON public.table_sessions (table_id, session_status, expires_at DESC);

CREATE INDEX IF NOT EXISTS idx_table_sessions_restaurant
  ON public.table_sessions (restaurant_id, created_at DESC);

ALTER TABLE public.table_sessions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Owner and manager can read table sessions" ON public.table_sessions;
CREATE POLICY "Owner and manager can read table sessions"
  ON public.table_sessions FOR SELECT
  USING (
    public.is_active_staff(ARRAY['owner', 'manager'])
    AND restaurant_id = public.current_staff_restaurant_id()
  );

-- 3. Create location_security_logs table (privacy-preserving: no raw customer lat/lng stored)
CREATE TABLE IF NOT EXISTS public.location_security_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  table_id UUID REFERENCES public.restaurant_tables(id) ON DELETE SET NULL,
  table_number TEXT,
  event_type TEXT NOT NULL
    CHECK (
      event_type IN (
        'location_verified',
        'location_failed',
        'blocked_outside_radius',
        'poor_accuracy',
        'permission_denied',
        'invalid_qr',
        'session_expired',
        'unverified_order_blocked'
      )
    ),
  distance_meters DOUBLE PRECISION,
  accuracy_meters DOUBLE PRECISION,
  configured_radius_meters INTEGER,
  details TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_location_security_logs_restaurant
  ON public.location_security_logs (restaurant_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_location_security_logs_event
  ON public.location_security_logs (restaurant_id, event_type);

ALTER TABLE public.location_security_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Owner and manager can read location security logs" ON public.location_security_logs;
CREATE POLICY "Owner and manager can read location security logs"
  ON public.location_security_logs FOR SELECT
  USING (
    public.is_active_staff(ARRAY['owner', 'manager'])
    AND restaurant_id = public.current_staff_restaurant_id()
  );

-- 4. Link orders to verified table_sessions
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS table_session_id UUID REFERENCES public.table_sessions(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_orders_table_session_id
  ON public.orders (table_session_id);
