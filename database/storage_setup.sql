-- Create a public bucket for coffee shop images
insert into storage.buckets (id, name, public)
values ('coffee-shops', 'coffee-shops', true)
on conflict (id) do nothing;

-- Set up access policies for the storage bucket
-- 1. Allow public access to view files
create policy "Public Access to Images"
on storage.objects for select
using ( bucket_id = 'coffee-shops' );

-- 2. Allow anyone to upload (Anon included) - For Demo Purposes
-- WARNING: In production, limit this to authenticated users!
create policy "Public Upload"
on storage.objects for insert
with check ( bucket_id = 'coffee-shops' );

-- 3. Allow anyone to update/delete (Optional, maybe specific to user?)
-- create policy "Public Update" ...
