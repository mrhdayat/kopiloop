-- FIX: Reset existing status timestamps to the past
-- This ensures that all existing 'sedang/ramai' statuses are treated as "old" and reset to "sepi" by the app.

UPDATE coffee_shops 
SET last_status_update = now() - interval '2 days';

-- Optional: Force status reset in DB too if you want it clean
UPDATE coffee_shops
SET status = 'sepi';
