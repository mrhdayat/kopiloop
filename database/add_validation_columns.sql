-- Add columns for extended validation
ALTER TABLE coffee_shops 
ADD COLUMN IF NOT EXISTS has_outdoor boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS has_toilet_clean boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS ambience text DEFAULT 'normal'; -- 'quiet', 'noisy', 'normal'

-- Create policy for updates just in case
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE policyname = 'Allow public updates to coffee_shops stats'
    ) THEN
        CREATE POLICY "Allow public updates to coffee_shops stats"
        ON coffee_shops FOR UPDATE
        USING (true) WITH CHECK (true);
    END IF;
END
$$;

-- IMPORTANT: Enable Realtime for coffee_shops
-- This ensures 'UPDATE' events are sent to all connected clients
ALTER PUBLICATION supabase_realtime ADD TABLE coffee_shops;
