-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Table: coffee_shops (Create if not exists)
create table if not exists coffee_shops (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  lat float8 not null,
  lng float8 not null,
  created_at timestamptz default now()
);

-- 2. Add Columns Safely (Run this to update existing table)
do $$ 
begin
  alter table coffee_shops add column if not exists description text;
  alter table coffee_shops add column if not exists address text;
  alter table coffee_shops add column if not exists halal boolean default false;
  alter table coffee_shops add column if not exists has_power_outlet boolean default false;
  alter table coffee_shops add column if not exists has_ac boolean default false;
  alter table coffee_shops add column if not exists has_outdoor boolean default false;
  alter table coffee_shops add column if not exists has_wifi boolean default false;
  alter table coffee_shops add column if not exists wifi_speed_mbps int;
  alter table coffee_shops add column if not exists avg_price_min int;
  alter table coffee_shops add column if not exists avg_price_max int;
  alter table coffee_shops add column if not exists open_time text;
  alter table coffee_shops add column if not exists close_time text;
  alter table coffee_shops add column if not exists images text[];
  alter table coffee_shops add column if not exists menu_images text[];
  alter table coffee_shops add column if not exists rating float8 default 0;
  alter table coffee_shops add column if not exists review_count int default 0;
end $$;

-- 3. Table: crowd_reports
create table if not exists crowd_reports (
  id uuid primary key default uuid_generate_v4(),
  coffee_shop_id uuid references coffee_shops(id) on delete cascade,
  user_id uuid references auth.users(id),
  crowd_level text check (crowd_level in ('sepi', 'sedang', 'ramai', 'full')),
  has_power_outlet_now boolean,
  wifi_stable_now boolean,
  photo_url text,
  created_at timestamptz default now()
);

-- 4. Table: user_profiles
create table if not exists user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  avatar_url text,
  contribution_count int default 0,
  badges jsonb default '[]'::jsonb
);

-- 5. Realtime Setup (Safe Version)
-- Only run if not already added. In Supabase UI > Replication is easier.
-- ignoring error: alter publication supabase_realtime add table crowd_reports;

-- 6. RLS Policies (OPEN FOR DEMO - Change this for Production!)
alter table coffee_shops enable row level security;
drop policy if exists "Public coffee shops are viewable by everyone" on coffee_shops;
create policy "Public coffee shops are viewable by everyone" on coffee_shops for select using (true);
-- Allow ANYONE to insert/update/delete (Fixes Admin Dashboard permissions without Login)
drop policy if exists "Enable all access for coffee_shops" on coffee_shops;
create policy "Enable all access for coffee_shops" on coffee_shops for all using (true) with check (true);

alter table crowd_reports enable row level security;
drop policy if exists "Public reports are viewable by everyone" on crowd_reports;
create policy "Public reports are viewable by everyone" on crowd_reports for select using (true);

drop policy if exists "Authenticated users can submit reports" on crowd_reports;
create policy "Authenticated users can submit reports" on crowd_reports for insert with check (auth.role() = 'authenticated');
