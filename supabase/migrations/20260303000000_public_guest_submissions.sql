-- Anonymous submissions are allowed only through active guests on published events.
-- The application additionally validates status, limits, and message length.
drop policy if exists "active guests are publicly identifiable" on public.guests;
create policy "active guests are publicly identifiable" on public.guests
for select to anon
using (
  is_active = true
  and exists (
    select 1
    from public.events e
    where e.id = event_id
      and e.is_published = true
  )
);

drop policy if exists "published events accept public guest records" on public.guests;
create policy "published events accept public guest records" on public.guests
for insert to anon
with check (
  is_active = true
  and max_guest_count between 1 and 4
  and length(display_name) between 2 and 100
  and exists (
    select 1
    from public.events e
    where e.id = event_id
      and e.is_published = true
  )
);

drop policy if exists "published events accept public rsvps" on public.rsvps;
create policy "published events accept public rsvps" on public.rsvps
for insert to anon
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

drop policy if exists "published events update public rsvps" on public.rsvps;
create policy "published events update public rsvps" on public.rsvps
for update to anon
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

drop policy if exists "published events accept public messages" on public.guest_messages;
create policy "published events accept public messages" on public.guest_messages
for insert to anon
with check (
  moderation_status = 'approved'
  and exists (
    select 1
    from public.events e
    join public.guests g on g.event_id = e.id
    where e.id = guest_messages.event_id
      and g.id = guest_messages.guest_id
      and g.is_active = true
      and e.is_published = true
  )
);
