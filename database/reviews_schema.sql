
-- 7. Table: Reviews (New!)
create table if not exists reviews (
  id uuid primary key default uuid_generate_v4(),
  coffee_shop_id uuid references coffee_shops(id) on delete cascade,
  user_id uuid references auth.users(id),
  rating int check (rating >= 1 and rating <= 5),
  content text,
  created_at timestamptz default now()
);

-- RLS for Reviews
alter table reviews enable row level security;
drop policy if exists "Public reviews are viewable by everyone" on reviews;
create policy "Public reviews are viewable by everyone" on reviews for select using (true);
drop policy if exists "Authenticated users can submit reviews" on reviews;
create policy "Authenticated users can submit reviews" on reviews for insert with check (auth.role() = 'authenticated');
-- For testing without real auth:
drop policy if exists "Enable all for reviews (TEST)" on reviews;
create policy "Enable all for reviews (TEST)" on reviews for all using (true) with check (true);
