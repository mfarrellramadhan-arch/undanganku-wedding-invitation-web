# Supabase setup

## Apply the initial migration

Run the migration with the Supabase CLI from the repository root:

```bash
supabase db push
```

The migration in `supabase/migrations/20260301000000_initial_schema.sql` creates the event content, guest, RSVP, message, digital gift, storage, and RLS foundations described in `PRD.md`.

## Environment variables

Copy `.env.example` to `.env.local` and fill in the values from the Supabase project settings. The `SUPABASE_SERVICE_ROLE_KEY` is server-only and must never be exposed to browser code, committed, or used in a Client Component.

## Public submissions

Anonymous RSVP and message writes are intentionally not granted directly through public table policies. They must be validated in a trusted Route Handler or Server Action and use the server-only admin client, with guest/event/token validation and rate limiting applied before writing.

## Storage

The migration creates `event-media` and `event-gifts` buckets. Public users can read only published event media through the application; uploads and updates are restricted to authenticated event owners.
