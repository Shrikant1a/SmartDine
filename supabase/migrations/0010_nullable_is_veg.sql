-- ============================================================================
-- Restivo / SmartDine Migration 0010: Allow neutral (non-veg/non-nonveg) items
-- Makes menu_items.is_veg nullable so items like water, tea, beverages, etc.
-- do not require Vegetarian or Non-vegetarian selection.
-- ============================================================================

ALTER TABLE public.menu_items
  ALTER COLUMN is_veg DROP NOT NULL,
  ALTER COLUMN is_veg DROP DEFAULT;
