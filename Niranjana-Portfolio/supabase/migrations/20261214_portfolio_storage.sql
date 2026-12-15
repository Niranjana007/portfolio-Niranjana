-- Run this migration in Supabase SQL Editor before enabling remote media.

create table if not exists public.portfolio_published (
  id text primary key,
  content jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.portfolio_drafts (
  id text primary key,
  content jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.portfolio_published enable row level security;
alter table public.portfolio_drafts enable row level security;

drop policy if exists "portfolio_published_public_read" on public.portfolio_published;
create policy "portfolio_published_public_read"
  on public.portfolio_published for select
  to anon, authenticated
  using (true);

drop policy if exists "portfolio_published_admin_write" on public.portfolio_published;
create policy "portfolio_published_admin_write"
  on public.portfolio_published for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "portfolio_drafts_admin_all" on public.portfolio_drafts;
create policy "portfolio_drafts_admin_all"
  on public.portfolio_drafts for all
  to authenticated
  using (true)
  with check (true);

insert into storage.buckets (id, name, public)
values ('portfolio-media', 'portfolio-media', true)
on conflict (id) do update set public = true;

drop policy if exists "portfolio_media_public_read" on storage.objects;
create policy "portfolio_media_public_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'portfolio-media');

drop policy if exists "portfolio_media_admin_write" on storage.objects;
create policy "portfolio_media_admin_write"
  on storage.objects for all
  to authenticated
  using (bucket_id = 'portfolio-media')
  with check (bucket_id = 'portfolio-media');
