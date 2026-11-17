create extension if not exists "pgcrypto";

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  couple_name text not null,
  cover_image_url text,
  og_image_url text,
  music_url text,
  timezone text not null default 'Asia/Jakarta',
  is_published boolean not null default false,
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.couple_profiles (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  person_key text not null check (person_key in ('groom', 'bride')),
  full_name text not null,
  nickname text,
  family_description text,
  photo_url text,
  sort_order integer not null default 0,
  unique (event_id, person_key)
);

create table if not exists public.love_story_items (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  story_date date,
  title text not null,
  description text not null,
  image_url text,
  sort_order integer not null default 0
);

create table if not exists public.event_schedules (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  event_type text not null check (event_type in ('ceremony', 'reception')),
  title text not null,
  start_at timestamptz not null,
  end_at timestamptz,
  venue_name text not null,
  address text not null,
  maps_url text,
  calendar_url text,
  sort_order integer not null default 0,
  check (end_at is null or end_at >= start_at)
);

create table if not exists public.media_items (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  media_type text not null check (media_type in ('image', 'video')),
  url text not null,
  thumbnail_url text,
  alt_text text,
  caption text,
  sort_order integer not null default 0,
  is_published boolean not null default true
);

create table if not exists public.guests (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  display_name text not null,
  slug text not null,
  phone text,
  group_name text,
  max_guest_count integer not null default 1 check (max_guest_count >= 0),
  public_token_hash text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (event_id, slug)
);

create table if not exists public.rsvps (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  guest_id uuid not null references public.guests(id) on delete cascade,
  status text not null check (status in ('attending', 'not_attending', 'maybe')),
  guest_count integer not null default 0 check (guest_count >= 0),
  note text,
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (event_id, guest_id),
  check (status <> 'not_attending' or guest_count = 0)
);

create table if not exists public.guest_messages (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  guest_id uuid references public.guests(id) on delete set null,
  sender_name text not null,
  message text not null,
  moderation_status text not null default 'pending' check (moderation_status in ('pending', 'approved', 'rejected')),
  moderated_by uuid references auth.users(id) on delete set null,
  moderated_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.gift_accounts (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  provider_type text not null,
  provider_name text not null,
  account_name text not null,
  account_number text not null,
  display_label text,
  sort_order integer not null default 0,
  is_published boolean not null default true
);

create table if not exists public.gift_qr_codes (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  label text,
  image_url text not null,
  is_published boolean not null default true
);

create index if not exists guests_event_slug_idx on public.guests(event_id, slug);
create index if not exists guests_event_active_idx on public.guests(event_id, is_active);
create index if not exists rsvps_event_status_idx on public.rsvps(event_id, status);
create index if not exists guest_messages_event_status_idx on public.guest_messages(event_id, moderation_status);
create index if not exists media_items_event_published_idx on public.media_items(event_id, is_published);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_events_updated_at on public.events;
create trigger set_events_updated_at before update on public.events
for each row execute function public.set_updated_at();

drop trigger if exists set_guests_updated_at on public.guests;
create trigger set_guests_updated_at before update on public.guests
for each row execute function public.set_updated_at();

drop trigger if exists set_rsvps_updated_at on public.rsvps;
create trigger set_rsvps_updated_at before update on public.rsvps
for each row execute function public.set_updated_at();

create or replace function public.owns_event(target_event_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.events
    where id = target_event_id and created_by = (select auth.uid())
  );
$$;

revoke all on function public.owns_event(uuid) from public;
grant execute on function public.owns_event(uuid) to authenticated;

alter table public.events enable row level security;
alter table public.couple_profiles enable row level security;
alter table public.love_story_items enable row level security;
alter table public.event_schedules enable row level security;
alter table public.media_items enable row level security;
alter table public.guests enable row level security;
alter table public.rsvps enable row level security;
alter table public.guest_messages enable row level security;
alter table public.gift_accounts enable row level security;
alter table public.gift_qr_codes enable row level security;

drop policy if exists "published events are publicly readable" on public.events;
create policy "published events are publicly readable" on public.events
for select to anon, authenticated using (is_published = true);

drop policy if exists "owners manage events" on public.events;
create policy "owners manage events" on public.events
for all to authenticated using (created_by = (select auth.uid()))
with check (created_by = (select auth.uid()));

drop policy if exists "published couple profiles are publicly readable" on public.couple_profiles;
create policy "published couple profiles are publicly readable" on public.couple_profiles
for select to anon, authenticated using (exists (select 1 from public.events e where e.id = event_id and e.is_published));

drop policy if exists "owners manage couple profiles" on public.couple_profiles;
create policy "owners manage couple profiles" on public.couple_profiles
for all to authenticated using (public.owns_event(event_id)) with check (public.owns_event(event_id));

drop policy if exists "published love stories are publicly readable" on public.love_story_items;
create policy "published love stories are publicly readable" on public.love_story_items
for select to anon, authenticated using (exists (select 1 from public.events e where e.id = event_id and e.is_published));

drop policy if exists "owners manage love stories" on public.love_story_items;
create policy "owners manage love stories" on public.love_story_items
for all to authenticated using (public.owns_event(event_id)) with check (public.owns_event(event_id));

drop policy if exists "published schedules are publicly readable" on public.event_schedules;
create policy "published schedules are publicly readable" on public.event_schedules
for select to anon, authenticated using (exists (select 1 from public.events e where e.id = event_id and e.is_published));

drop policy if exists "owners manage schedules" on public.event_schedules;
create policy "owners manage schedules" on public.event_schedules
for all to authenticated using (public.owns_event(event_id)) with check (public.owns_event(event_id));

drop policy if exists "published media are publicly readable" on public.media_items;
create policy "published media are publicly readable" on public.media_items
for select to anon, authenticated using (is_published and exists (select 1 from public.events e where e.id = event_id and e.is_published));

drop policy if exists "owners manage media" on public.media_items;
create policy "owners manage media" on public.media_items
for all to authenticated using (public.owns_event(event_id)) with check (public.owns_event(event_id));

drop policy if exists "active guests on published events are publicly readable" on public.guests;
create policy "active guests on published events are publicly readable" on public.guests
for select to anon, authenticated using (is_active and exists (select 1 from public.events e where e.id = event_id and e.is_published));

drop policy if exists "owners manage guests" on public.guests;
create policy "owners manage guests" on public.guests
for all to authenticated using (public.owns_event(event_id)) with check (public.owns_event(event_id));

drop policy if exists "owners read rsvps" on public.rsvps;
create policy "owners read rsvps" on public.rsvps
for select to authenticated using (public.owns_event(event_id));

drop policy if exists "owners manage rsvps" on public.rsvps;
create policy "owners manage rsvps" on public.rsvps
for all to authenticated using (public.owns_event(event_id)) with check (public.owns_event(event_id));

drop policy if exists "approved messages are publicly readable" on public.guest_messages;
create policy "approved messages are publicly readable" on public.guest_messages
for select to anon, authenticated using (moderation_status = 'approved' and exists (select 1 from public.events e where e.id = event_id and e.is_published));

drop policy if exists "owners manage messages" on public.guest_messages;
create policy "owners manage messages" on public.guest_messages
for all to authenticated using (public.owns_event(event_id)) with check (public.owns_event(event_id));

drop policy if exists "published gift accounts are publicly readable" on public.gift_accounts;
create policy "published gift accounts are publicly readable" on public.gift_accounts
for select to anon, authenticated using (is_published and exists (select 1 from public.events e where e.id = event_id and e.is_published));

drop policy if exists "owners manage gift accounts" on public.gift_accounts;
create policy "owners manage gift accounts" on public.gift_accounts
for all to authenticated using (public.owns_event(event_id)) with check (public.owns_event(event_id));

drop policy if exists "published QR codes are publicly readable" on public.gift_qr_codes;
create policy "published QR codes are publicly readable" on public.gift_qr_codes
for select to anon, authenticated using (is_published and exists (select 1 from public.events e where e.id = event_id and e.is_published));

drop policy if exists "owners manage QR codes" on public.gift_qr_codes;
create policy "owners manage QR codes" on public.gift_qr_codes
for all to authenticated using (public.owns_event(event_id)) with check (public.owns_event(event_id));

insert into storage.buckets (id, name, public)
values ('event-media', 'event-media', true), ('event-gifts', 'event-gifts', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists "public can read event assets" on storage.objects;
create policy "public can read event assets" on storage.objects
for select to anon, authenticated using (bucket_id in ('event-media', 'event-gifts'));

drop policy if exists "owners can upload event assets" on storage.objects;
create policy "owners can upload event assets" on storage.objects
for insert to authenticated with check (
  bucket_id in ('event-media', 'event-gifts')
  and public.owns_event((storage.foldername(name))[1]::uuid)
);

drop policy if exists "owners can update event assets" on storage.objects;
create policy "owners can update event assets" on storage.objects
for update to authenticated using (
  bucket_id in ('event-media', 'event-gifts')
  and public.owns_event((storage.foldername(name))[1]::uuid)
);

drop policy if exists "owners can delete event assets" on storage.objects;
create policy "owners can delete event assets" on storage.objects
for delete to authenticated using (
  bucket_id in ('event-media', 'event-gifts')
  and public.owns_event((storage.foldername(name))[1]::uuid)
);
