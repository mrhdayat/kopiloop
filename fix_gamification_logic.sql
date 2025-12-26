-- GAMIFICATION LOGIC: XP & Ranks
-- Run this to make the Profile Check actually WORK!

-- 1. Helper Function to Increment XP & Auto-Rank Up
CREATE OR REPLACE FUNCTION public.add_xp()
RETURNS trigger AS $$
DECLARE
  xp_gain int := 0;
  current_xp int;
  new_xp int;
  user_id uuid;
BEGIN
  -- Determine XP amount based on table
  IF TG_TABLE_NAME = 'reviews' THEN
    xp_gain := 50; -- Big points for reviews
    user_id := new.user_id;
  ELSIF TG_TABLE_NAME = 'crowd_reports' THEN
    xp_gain := 10; -- Small points for status update
    user_id := new.user_id;
  ELSIF TG_TABLE_NAME = 'facility_reports' THEN
    xp_gain := 5; -- Small points for facility check
    user_id := new.user_id;
  END IF;

  -- Only proceed if user is real (UUID)
  -- (My code uses random strings for ghosts, which will fail UUID cast. Safe check.)
  BEGIN
    PERFORM user_id::uuid;
  EXCEPTION WHEN others THEN
    RETURN new; -- Ghost user, ignore
  END;

  -- Update Profile
  IF xp_gain > 0 THEN
    UPDATE public.user_profiles
    SET xp = xp + xp_gain,
        last_seen = now()
    WHERE id = user_id
    RETURNING xp INTO new_xp;
    
    -- Auto Rank Up Logic
    -- 0-100: Warga Sipil
    -- 100-300: Kopi Scout 🥉
    -- 300-600: Coffee Hunter 🥈
    -- 600-1000: Caffeine Elite 🥇
    -- 1000+: Kopi Lord 👑
    
    IF new_xp >= 1000 THEN
      UPDATE public.user_profiles SET current_rank = 'Kopi Lord 👑' WHERE id = user_id;
    ELSIF new_xp >= 600 THEN
      UPDATE public.user_profiles SET current_rank = 'Caffeine Elite 🥇' WHERE id = user_id;
    ELSIF new_xp >= 300 THEN
      UPDATE public.user_profiles SET current_rank = 'Coffee Hunter 🥈' WHERE id = user_id;
    ELSIF new_xp >= 100 THEN
      UPDATE public.user_profiles SET current_rank = 'Kopi Scout 🥉' WHERE id = user_id;
    END IF;
  END IF;

  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Attach Triggers to Tables

-- A. Reviews (+50 XP)
DROP TRIGGER IF EXISTS on_review_add_xp ON public.reviews;
CREATE TRIGGER on_review_add_xp
  AFTER INSERT ON public.reviews
  FOR EACH ROW EXECUTE PROCEDURE public.add_xp();

-- B. Crowd Reports / Status Update (+10 XP)
DROP TRIGGER IF EXISTS on_crowd_add_xp ON public.crowd_reports;
CREATE TRIGGER on_crowd_add_xp
  AFTER INSERT ON public.crowd_reports
  FOR EACH ROW EXECUTE PROCEDURE public.add_xp();

-- C. Facility Validation (+5 XP)
DROP TRIGGER IF EXISTS on_facility_add_xp ON public.facility_reports;
CREATE TRIGGER on_facility_add_xp
  AFTER INSERT ON public.facility_reports
  FOR EACH ROW EXECUTE PROCEDURE public.add_xp();
