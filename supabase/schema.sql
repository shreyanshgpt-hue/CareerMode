-- Cardkhata — run in a NEW Supabase project (not Kharcha).
-- SQL Editor → New query → paste → Run.

create extension if not exists "pgcrypto";

create table if not exists public.contacts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  full_name text not null default '',
  job_title text,
  company text,
  phone text,
  email text,
  website text,
  address text,
  notes text not null default '',
  linkedin_url text,
  linkedin_candidates jsonb not null default '[]'::jsonb,
  card_image_path text,
  event_name text,
  met_on date not null default current_date,
  raw_ocr jsonb
);

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists contacts_updated_at on public.contacts;
create trigger contacts_updated_at
  before update on public.contacts
  for each row execute procedure public.touch_updated_at();

alter table public.contacts enable row level security;

drop policy if exists "cardkhata personal write" on public.contacts;
create policy "cardkhata personal write"
  on public.contacts for all
  using (true)
  with check (true);

insert into storage.buckets (id, name, public)
values ('card-images', 'card-images', true)
on conflict (id) do nothing;

drop policy if exists "cardkhata images read" on storage.objects;
create policy "cardkhata images read"
  on storage.objects for select
  using (bucket_id = 'card-images');

drop policy if exists "cardkhata images write" on storage.objects;
create policy "cardkhata images write"
  on storage.objects for insert
  with check (bucket_id = 'card-images');

drop policy if exists "cardkhata images update" on storage.objects;
create policy "cardkhata images update"
  on storage.objects for update
  using (bucket_id = 'card-images');

drop policy if exists "cardkhata images delete" on storage.objects;
create policy "cardkhata images delete"
  on storage.objects for delete
  using (bucket_id = 'card-images');
