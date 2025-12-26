-- 1. Favorites Table
CREATE TABLE IF NOT EXISTS user_favorites (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  coffee_shop_id uuid REFERENCES coffee_shops(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, coffee_shop_id)
);

-- 2. Feedback Table
CREATE TABLE IF NOT EXISTS app_feedback (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL, -- Can be anon
  content text NOT NULL,
  rating int DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- 3. Enhance User Profiles for Gamification
-- Ensure user_profiles exists (it was in supabase_schema.sql)
-- We add columns for XP, Rank, and specialized badges logic
ALTER TABLE user_profiles 
ADD COLUMN IF NOT EXISTS xp int DEFAULT 0,
ADD COLUMN IF NOT EXISTS current_rank text DEFAULT 'Warga Sipil', -- Kopi Scout, WiFi Warrior, etc.
ADD COLUMN IF NOT EXISTS last_seen timestamptz DEFAULT now();

-- 4. Policies
ALTER TABLE user_favorites ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage their own favorites" ON user_favorites
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

ALTER TABLE app_feedback ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can submit feedback" ON app_feedback
  FOR INSERT WITH CHECK (true);
