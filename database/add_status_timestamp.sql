-- Add last_status_update column to coffee_shops
-- This allows the frontend to ignore/reset status that is older than "today"
ALTER TABLE coffee_shops 
ADD COLUMN IF NOT EXISTS last_status_update timestamptz DEFAULT now();

-- Optional: Create a cron job to reset it nightly (Requires pg_cron extension)
-- For now, the application logic will handle the "Lazy Reset" by checking the date.
