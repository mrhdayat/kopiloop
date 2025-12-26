-- Add 'status' column to coffee_shops for real-time crowd level display
-- This avoids expensive joins on the main map query

ALTER TABLE coffee_shops 
ADD COLUMN IF NOT EXISTS status text DEFAULT 'sepi';

-- Ensure it checks against valid values
ALTER TABLE coffee_shops 
DROP CONSTRAINT IF EXISTS coffee_shops_status_check;

ALTER TABLE coffee_shops 
ADD CONSTRAINT coffee_shops_status_check 
CHECK (status IN ('sepi', 'sedang', 'ramai', 'full'));

-- Policy to allow authenticated users to UPDATE status (for crowd voting)
-- Note: In a real production app, this would be done via a Secure Postgres Function (RPC) 
-- to prevent users from arbitrarily setting status. For this demo, direct update is fine.
CREATE POLICY "Allow public status updates" 
ON coffee_shops 
FOR UPDATE 
USING (true)
WITH CHECK (true);
