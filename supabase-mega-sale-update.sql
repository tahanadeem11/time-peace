-- Add mega sale support to discounts table
-- Add is_mega_sale flag to identify store-wide mega sales
ALTER TABLE discounts ADD COLUMN IF NOT EXISTS is_mega_sale BOOLEAN DEFAULT FALSE;

-- Add index for faster mega sale queries
CREATE INDEX IF NOT EXISTS idx_discounts_is_mega_sale ON discounts(is_mega_sale);
CREATE INDEX IF NOT EXISTS idx_discounts_dates ON discounts(start_date, end_date);

-- Add mega sale section to homepage_sections if it doesn't exist
INSERT INTO homepage_sections (id, type, title, enabled, order_index, config)
VALUES ('00000000-0000-0000-0000-000000000308', 'mega_sale', 'Mega Sale', FALSE, 3.5, '{"limit": 8}'::jsonb)
ON CONFLICT DO NOTHING;















