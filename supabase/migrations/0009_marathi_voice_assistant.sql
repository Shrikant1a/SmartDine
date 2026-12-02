-- ============================================================================
-- Restivo / SmartDine Migration 0009: Marathi Female Voice Food Assistant
-- Extends existing menu_items with Marathi localization & narration fields.
-- ============================================================================

ALTER TABLE public.menu_items
  ADD COLUMN IF NOT EXISTS name_mr TEXT,
  ADD COLUMN IF NOT EXISTS description_mr TEXT,
  ADD COLUMN IF NOT EXISTS ingredients_mr TEXT,
  ADD COLUMN IF NOT EXISTS flavour_mr TEXT,
  ADD COLUMN IF NOT EXISTS preparation_mr TEXT;

-- Non-destructive backfill for common dishes where name_mr is not yet set
UPDATE public.menu_items
SET name_mr = CASE LOWER(TRIM(name))
  WHEN 'rotti' THEN 'पोळी'
  WHEN 'roti' THEN 'पोळी'
  WHEN 'butter naan' THEN 'बटर नान'
  WHEN 'jeera rice' THEN 'जिरा राईस'
  WHEN 'paneer butter masala' THEN 'पनीर बटर मसाला'
  WHEN 'chicken handi' THEN 'चिकन हंडी'
  WHEN 'veg biryani' THEN 'व्हेज बिर्याणी'
  WHEN 'masala chai' THEN 'मसाला चहा'
  WHEN 'coffee' THEN 'कॉफी'
  WHEN 'water bottle' THEN 'पाण्याची बाटली'
  WHEN 'watter bottle' THEN 'पाण्याची बाटली'
  WHEN 'paneer pizza' THEN 'पनीर पिझ्झा'
  ELSE name_mr
END
WHERE name_mr IS NULL;
