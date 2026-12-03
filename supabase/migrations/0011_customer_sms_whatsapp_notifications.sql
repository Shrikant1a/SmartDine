-- ==============================================================================
-- Restivo Migration 0011: Automatic Customer SMS & WhatsApp Notifications
-- ==============================================================================

-- 1. Extend restaurants with per-hotel SMS & WhatsApp Business configuration
ALTER TABLE public.restaurants
  ADD COLUMN IF NOT EXISTS sms_enabled BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS whatsapp_enabled BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS sms_provider TEXT NOT NULL DEFAULT 'twilio',
  ADD COLUMN IF NOT EXISTS sms_sender_id TEXT,
  ADD COLUMN IF NOT EXISTS sms_dlt_template_id TEXT,
  ADD COLUMN IF NOT EXISTS sms_webhook_url TEXT,
  ADD COLUMN IF NOT EXISTS sms_api_key_encrypted TEXT,
  ADD COLUMN IF NOT EXISTS sms_api_secret_encrypted TEXT,
  ADD COLUMN IF NOT EXISTS whatsapp_business_name TEXT,
  ADD COLUMN IF NOT EXISTS whatsapp_phone_number_id TEXT,
  ADD COLUMN IF NOT EXISTS whatsapp_access_token_encrypted TEXT,
  ADD COLUMN IF NOT EXISTS whatsapp_template_name TEXT NOT NULL DEFAULT 'smartdine_payment_thank_you',
  ADD COLUMN IF NOT EXISTS notification_message_template TEXT;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'restaurants_sms_provider_check'
  ) THEN
    ALTER TABLE public.restaurants
      ADD CONSTRAINT restaurants_sms_provider_check
      CHECK (sms_provider IN ('twilio', 'msg91', 'fast2sms', 'webhook'));
  END IF;
END $$;

-- 2. Extend notification_logs for SMS + WhatsApp + Delivery Tracking + Deduplication
ALTER TABLE public.notification_logs
  ADD COLUMN IF NOT EXISTS customer_name TEXT,
  ADD COLUMN IF NOT EXISTS event_key TEXT;

ALTER TABLE public.notification_logs
  DROP CONSTRAINT IF EXISTS notification_logs_channel_check;
ALTER TABLE public.notification_logs
  ADD CONSTRAINT notification_logs_channel_check
  CHECK (channel IN ('sms', 'whatsapp', 'system'));

ALTER TABLE public.notification_logs
  DROP CONSTRAINT IF EXISTS notification_logs_status_check;
ALTER TABLE public.notification_logs
  ADD CONSTRAINT notification_logs_status_check
  CHECK (status IN ('queued', 'sent', 'delivered', 'failed', 'skipped'));

CREATE UNIQUE INDEX IF NOT EXISTS idx_notification_logs_event_key_unique
  ON public.notification_logs (event_key)
  WHERE event_key IS NOT NULL AND status IN ('queued', 'sent', 'delivered');

CREATE INDEX IF NOT EXISTS idx_notification_logs_restaurant_created
  ON public.notification_logs (restaurant_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_notification_logs_order_id
  ON public.notification_logs (order_id)
  WHERE order_id IS NOT NULL;
