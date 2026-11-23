-- Execute this in Supabase Dashboard -> SQL Editor.
-- It is safe to run repeatedly.

alter table public.rsvps enable row level security;

-- Remove conflicting public policies if they exist from earlier migrations.
drop policy if exists "published events accept public rsvps" on public.rsvps;
drop policy if exists "published events update public rsvps" on public.rsvps;
drop policy if exists "published rsvps are publicly readable" on public.rsvps;

create policy "published events accept public rsvps"
on public.rsvps
for insert
to anon, authenticated
with check (
  exists (
    select 1
    from public.events e
    join public.guests g on g.event_id = e.id
    where e.id = rsvps.event_id
      and g.id = rsvps.guest_id
      and g.is_active = true
      and e.is_published = true
  )
);

create policy "published events update public rsvps"
on public.rsvps
for update
to anon, authenticated
using (
  exists (
    select 1
    from public.events e
    join public.guests g on g.event_id = e.id
    where e.id = rsvps.event_id
      and g.id = rsvps.guest_id
      and g.is_active = true
      and e.is_published = true
  )
)
with check (
  exists (
    select 1
    from public.events e
    join public.guests g on g.event_id = e.id
    where e.id = rsvps.event_id
      and g.id = rsvps.guest_id
      and g.is_active = true
      and e.is_published = true
  )
);

create policy "published rsvps are publicly readable"
on public.rsvps
for select
to anon, authenticated
using (
  exists (
    select 1
    from public.events e
    where e.id = rsvps.event_id
      and e.is_published = true
  )
);

-- Allow public guest lookup and self-registration required by the public route.
drop policy if exists "active guests are publicly identifiable" on public.guests;
drop policy if exists "published events accept public guest records" on public.guests;

create policy "active guests are publicly identifiable"
on public.guests
for select
to anon, authenticated
using (
  is_active = true
  and exists (
    select 1 from public.events e
    where e.id = public.guests.event_id
      and e.is_published = true
  )
);

create policy "published events accept public guest records"
on public.guests
for insert
to anon, authenticated
with check (
  is_active = true
  and max_guest_count between 1 and 4
  and length(display_name) between 2 and 100
  and exists (
    select 1 from public.events e
    where e.id = public.guests.event_id
      and e.is_published = true
  )
);

-- Public, approved guest messages.
drop policy if exists "approved messages are publicly readable" on public.guest_messages;
create policy "approved messages are publicly readable"
on public.guest_messages
for select
to anon, authenticated
using (
  moderation_status = 'approved'
  and exists (
    select 1 from public.events e
    where e.id = public.guest_messages.event_id
      and e.is_published = true
  )
);

drop policy if exists "published events accept public messages" on public.guest_messages;
create policy "published events accept public messages"
on public.guest_messages
for insert
to anon, authenticated
with check (
  moderation_status = 'approved'
  and exists (
    select 1
    from public.events e
    join public.guests g on g.event_id = e.id
    where e.id = public.guest_messages.event_id
      and g.id = public.guest_messages.guest_id
      and g.is_active = true
      and e.is_published = true
  )
);
