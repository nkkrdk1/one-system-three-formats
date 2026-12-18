-- One System, Three Formats – Supabase setup
-- Run once in Supabase → SQL Editor → New query → Run.

-- 1. Table with one row per hand-in
create table if not exists public.submissions (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  contributor text not null check (char_length(contributor) between 1 and 80),
  figma_url   text not null check (figma_url ~* '^https://([a-z0-9-]+\.)?figma\.com/'),
  poster_path text not null,
  story_path  text not null,
  square_path text not null,
  properties_path text  -- screenshot of the properties panel (required by the upload form)
);

-- For projects set up before the screenshot field was added
alter table public.submissions add column if not exists properties_path text;

alter table public.submissions enable row level security;

-- Newer Supabase projects don't grant table access to the public roles automatically
grant select, insert on public.submissions to anon, authenticated;

-- Everyone can see the gallery
drop policy if exists "Anyone can view submissions" on public.submissions;
create policy "Anyone can view submissions"
  on public.submissions for select
  to anon, authenticated
  using (true);

-- Everyone can hand in (no update / delete – do that from the dashboard)
drop policy if exists "Anyone can submit" on public.submissions;
create policy "Anyone can submit"
  on public.submissions for insert
  to anon, authenticated
  with check (true);

-- 2. Public storage bucket for the images (max 10 MB, images only)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('submissions', 'submissions', true, 10485760,
        array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Everyone can upload new images to the bucket (but not overwrite or delete)
drop policy if exists "Anyone can upload submission images" on storage.objects;
create policy "Anyone can upload submission images"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'submissions');
