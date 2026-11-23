-- Public RSVP reads are limited to published events.
-- This supports public aggregation and verification while owner/admin policies remain authoritative.
drop policy if exists "published rsvps are publicly readable" on public.rsvps;
create policy "published rsvps are publicly readable" on public.rsvps
for select to anon, authenticated
using (
  exists (
    select 1
    from public.events e
    where e.id = event_id
      and e.is_published = true
  )
);
