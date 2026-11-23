-- Public guest submissions are visible immediately unless an admin rejects them.
-- Admin moderation remains available through the dashboard.
alter table public.guest_messages
  alter column moderation_status set default 'approved';

-- Keep existing pending submissions public too, unless they are explicitly rejected.
-- This migration preserves rejected submissions as hidden.
update public.guest_messages
set moderation_status = 'approved'
where moderation_status = 'pending';

-- Public RLS and API both expose approved messages only.
drop policy if exists "approved messages are publicly readable" on public.guest_messages;
create policy "approved messages are publicly readable" on public.guest_messages
for select to anon, authenticated
using (
  moderation_status = 'approved'
  and exists (
    select 1
    from public.events e
    where e.id = event_id
      and e.is_published
  )
);
