-- NUCLEAR FIX: Clean slate for reports tables
DROP TABLE IF EXISTS crowd_reports CASCADE;
DROP TABLE IF EXISTS facility_reports CASCADE;

-- 1. Recreate Crowd Reports Table
CREATE TABLE crowd_reports (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  coffee_shop_id uuid REFERENCES coffee_shops(id) ON DELETE CASCADE,
  user_id text NOT NULL,
  crowd_level text NOT NULL CHECK (crowd_level IN ('sepi', 'sedang', 'ramai', 'full')),
  created_at timestamptz DEFAULT now()
);

-- RLS
ALTER TABLE crowd_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public inserts for crowd_reports"
ON crowd_reports FOR INSERT TO public WITH CHECK (true);

CREATE POLICY "Allow public select for crowd_reports"
ON crowd_reports FOR SELECT TO public USING (true);


-- 2. Recreate Facility Reports Table
CREATE TABLE facility_reports (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  coffee_shop_id uuid REFERENCES coffee_shops(id) ON DELETE CASCADE,
  user_id text NOT NULL,
  facility_type text NOT NULL,
  vote_value text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- RLS
ALTER TABLE facility_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public inserts for facility_reports"
ON facility_reports FOR INSERT TO public WITH CHECK (true);

CREATE POLICY "Allow public select for facility_reports"
ON facility_reports FOR SELECT TO public USING (true);


-- 3. Ensure Columns Exist in coffee_shops (Safe Update)
ALTER TABLE coffee_shops 
ADD COLUMN IF NOT EXISTS parking_info text DEFAULT 'Parkir Pinggir Jalan';

ALTER TABLE coffee_shops 
ADD COLUMN IF NOT EXISTS has_prayer_room boolean DEFAULT false;

ALTER TABLE coffee_shops 
ADD COLUMN IF NOT EXISTS wifi_speed_mbps integer DEFAULT 0;

-- 4. Enable Public Updates on coffee_shops (Safe Re-run)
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
