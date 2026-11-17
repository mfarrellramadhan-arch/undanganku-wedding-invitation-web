# PRD — Digital Wedding Invitation Website

**Version:** 1.0  
**Status:** Development-ready draft  
**Tech stack:** Next.js App Router, Tailwind CSS, Supabase PostgreSQL

## 1. Product Summary and Goals

This product is a digital wedding invitation website shared through a personalized link such as `/?to=GuestName`. Guests can view the couple and event information, confirm attendance, send wishes, and view digital gift information. The couple/admin can manage guests, generate personalized links, monitor RSVPs, and moderate messages.

### Goals

1. Provide a personal, elegant, fast, and mobile-first invitation experience.
2. Replace manual RSVP tracking with centralized data.
3. Make event time, location, and key information easy to find.
4. Provide a guestbook/wishes channel and digital gift information.
5. Provide a simple dashboard for the couple/admin.

### Success metrics

- Guests can open the invitation and find event details within two interactions.
- An RSVP can be completed in under two minutes.
- Admins can create and copy personalized links and WhatsApp templates.
- Dashboard statistics remain consistent with Supabase data.
- The site works comfortably on smartphones over a typical 4G connection.

### Out of scope for the MVP

- Direct payment processing for gifts.
- Two-way chat.
- Automatic sending through the WhatsApp Business API.
- Native Android/iOS applications.
- Complex multi-event management within one account.

## 2. Target Users

### Wedding guests

Guests receive a personalized link through WhatsApp or another channel and generally access it from a smartphone. They need information that is concise, clear, readable, and easy to share.

### Couple/Admin

The couple or an appointed operator who manages event content, the guest list, invitation links, RSVPs, and messages.

## 3. User Stories

### Guest user stories

| ID | User story | Acceptance criteria |
|---|---|---|
| G-01 | As a guest, I want to see my name on the cover so the invitation feels personal. | The name is read from `to`, decoded, escaped, and has a fallback. |
| G-02 | I want to press “Open Invitation” to reveal the invitation. | Content opens and background music is attempted after a user gesture. |
| G-03 | I want to see the couple profile and love story. | Profile and timeline are readable on mobile and desktop. |
| G-04 | I want to see ceremony and reception details. | Date, time, venue, and address are clear. |
| G-05 | I want to see a countdown. | Days, hours, minutes, and seconds use the event timezone. |
| G-06 | I want to open the venue in Google Maps. | The button opens the correct Maps URL. |
| G-07 | I want to save the event to Google Calendar. | The Calendar event contains correct information. |
| G-08 | I want to view pre-wedding photos and videos. | Media provides thumbnails, lazy loading, and a lightbox. |
| G-09 | I want to confirm attendance and guest count. | The form is validated and the response is saved. |
| G-10 | I want to send a wish or prayer. | The message is saved and its moderation status is communicated. |
| G-11 | I want to copy a bank account number or view QRIS. | Copy and QRIS functionality work correctly. |

### Admin user stories

| ID | User story | Acceptance criteria |
|---|---|---|
| A-01 | I want to log in securely. | Admin routes require a valid session. |
| A-02 | I want to manage the guest list. | Admins can add, edit, deactivate, and search guests. |
| A-03 | I want to generate personalized links automatically. | A unique link is created from a guest slug/token. |
| A-04 | I want to copy the link and WhatsApp template. | Copy buttons provide success/failure feedback. |
| A-05 | I want to monitor RSVP statistics. | Attending, not attending, maybe, no response, and totals are shown. |
| A-06 | I want to moderate messages. | Admins can approve, reject, or delete messages. |

## 4. Functional Specifications

### 4.1 Cover and personalization

- Support `/?to=GuestName`.
- Decode and render `to` as plain text, never as HTML.
- Use “Guest” as the fallback when the parameter is missing.
- Display the couple’s names, date, guest name, decoration, and an **Open Invitation** button.
- After opening, show the main content and attempt background music playback.
- Provide mute/unmute controls.
- If autoplay is rejected, the invitation must continue working and provide manual playback controls.

### 4.2 Profile and love story

- Profile includes photos, full/preferred names, and optional family information.
- Love Story is a chronological timeline with date/year, title, description, and optional photo.
- Empty sections may be hidden without breaking the layout.

### 4.3 Event details, countdown, Maps, and Calendar

Support at least **Wedding Ceremony** and **Reception**. Each event includes a name, date, start/end time, timezone, venue, address, Google Maps URL, and Google Calendar button.

The countdown displays days, hours, minutes, and seconds; uses consistent timestamps and the event timezone; shows “Event is in progress” between start and end times; and shows “Event has ended” afterward. Calendar links contain title, time, location, description, and timezone.

### 4.4 Photo and video gallery

- Support WebP/AVIF/JPEG/PNG photos and videos from URLs or storage.
- Provide thumbnails, lazy loading, lightbox, captions, and alt text.
- Videos must not autoplay with sound.
- Failed media loads must show a fallback state.

### 4.5 RSVP

Minimum fields: name, status (`attending`, `not_attending`, `maybe`), guest count, and optional note.

- Name is required; guest count is at least 0 and limited by `max_guest_count`.
- A not-attending status may set guest count to 0.
- Each guest has one active RSVP and may update it.
- Submission must be idempotent to prevent duplicates.
- Show clear loading, success, and error states.

### 4.6 Guestbook and wishes

- Fields are sender name and message.
- Apply length limits, validation, sanitization, and rate limiting.
- Initial status is `pending`; only `approved` messages are public.
- Admins can approve, reject, and delete messages.
- Public messages support pagination or infinite loading.
- Auto-approval may be a configuration option.

### 4.7 Digital gifts

- Bank/e-wallet records contain provider, account holder, account number, and label.
- Copy account numbers with Clipboard API and a fallback.
- Show a copy confirmation notification.
- Show QRIS as an image that can be enlarged/downloaded.
- Do not send account data to analytics.

### 4.8 Admin and link generator

- Use Supabase Auth for login.
- Guest CRUD includes name, slug, optional contact, group, guest limit, and active status.
- Generate links from the application domain and a unique slug/token.
- Provide copy buttons for the invitation link and WhatsApp template.
- Supported placeholders: `{guest_name}`, `{invitation_link}`, `{couple_name}`, `{event_date}`.

Example:

```text
Hello {guest_name}, we would like to invite you to our wedding celebration.
Please open the invitation through this link:
{invitation_link}
```

### 4.9 Dashboard and moderation

Show total guests, attending, not attending, maybe, no response, estimated attendees, response rate, and recent RSVPs. Attending means RSVP `attending`; not attending means `not_attending`; maybe means `maybe`; no response means no active RSVP; estimated attendees is the sum of `guest_count` for attending RSVPs.

Moderation provides Pending/Approved/Rejected filters, message preview, approve/reject/delete actions, and confirmation before permanent deletion.

## 5. Supabase Database Schema

All event-related tables include `event_id` for future multi-event support. Use UUIDs, timezone-aware timestamps, foreign keys, constraints, and indexes.

### 5.1 `events`

| Column | Type/rules | Description |
|---|---|---|
| `id` | uuid PK | Event ID |
| `slug` | text UNIQUE NOT NULL | Public identifier |
| `title` | text NOT NULL | Invitation title |
| `couple_name` | text NOT NULL | Couple name |
| `cover_image_url` | text | Cover image |
| `og_image_url` | text | OpenGraph image |
| `music_url` | text | Background music |
| `timezone` | text NOT NULL | Example: `Asia/Jakarta` |
| `is_published` | boolean default false | Publication status |
| `created_by` | uuid FK `auth.users.id` | Owner |
| `created_at`, `updated_at` | timestamptz | Audit timestamps |

### 5.2 Event content tables

- **`couple_profiles`:** `id`, `event_id`, `person_key` (`groom`/`bride`), `full_name`, `nickname`, `family_description`, `photo_url`, `sort_order`. Use `UNIQUE(event_id, person_key)`.
- **`love_story_items`:** `id`, `event_id`, `story_date`, `title`, `description`, `image_url`, `sort_order`.
- **`event_schedules`:** `id`, `event_id`, `event_type` (`ceremony`/`reception`), `title`, `start_at`, `end_at`, `venue_name`, `address`, `maps_url`, `calendar_url`, `sort_order`.
- **`media_items`:** `id`, `event_id`, `media_type` (`image`/`video`), `url`, `thumbnail_url`, `alt_text`, `caption`, `sort_order`, `is_published`.

### 5.3 Guests and interactions

- **`guests`:** `id`, `event_id`, `display_name`, `slug`, optional `phone`, optional `group_name`, `max_guest_count` (default 1), optional `public_token_hash`, `is_active`, `created_at`, `updated_at`. Use `UNIQUE(event_id, slug)`.
- **`rsvps`:** `id`, `event_id`, `guest_id`, `status` (`attending`/`not_attending`/`maybe`), `guest_count`, `note`, `submitted_at`, `updated_at`. Use `UNIQUE(event_id, guest_id)`.
- **`guest_messages`:** `id`, `event_id`, optional `guest_id`, `sender_name`, `message`, `moderation_status` (`pending`/`approved`/`rejected`), optional `moderated_by`, `moderated_at`, `created_at`.

### 5.4 Digital gift tables

- **`gift_accounts`:** `id`, `event_id`, `provider_type`, `provider_name`, `account_name`, `account_number`, `display_label`, `sort_order`, `is_published`.
- **`gift_qr_codes`:** `id`, `event_id`, `label`, `image_url`, `is_published`.

### 5.5 Relationships

```text
auth.users 1──N events
events 1──N couple_profiles
events 1──N love_story_items
events 1──N event_schedules
events 1──N media_items
events 1──N guests
guests 1──1 rsvps
events 1──N guest_messages
guests 1──N guest_messages (optional)
events 1──N gift_accounts
events 1──N gift_qr_codes
```

### 5.6 RLS and security

- Enable Row Level Security on every table.
- Public users may only read published events, published media, and `approved` messages.
- RSVP insert/update operations must use an active event and valid guest identifier/token.
- Admins may only read and modify events they own.
- Never expose the service role key to the browser.
- Perform sensitive operations through Server Actions, Route Handlers, or a trusted backend.
- Index `events.slug`, `guests(event_id, slug)`, `rsvps(event_id, status)`, and `guest_messages(event_id, moderation_status)`.

## 6. Next.js Routing and Page Structure

```text
app/
├── layout.tsx
├── page.tsx                           # Public invitation, query ?to=
├── loading.tsx
├── not-found.tsx
├── error.tsx
├── opengraph-image.tsx
├── api/
│   ├── rsvp/route.ts
│   ├── messages/route.ts
│   └── og/route.ts
├── auth/
│   ├── login/page.tsx
│   └── callback/route.ts
└── admin/
    ├── layout.tsx
    ├── page.tsx                       # Redirect to dashboard
    ├── dashboard/page.tsx
    ├── guests/page.tsx
    ├── guests/new/page.tsx
    ├── guests/[id]/edit/page.tsx
    ├── links/page.tsx
    └── messages/page.tsx
```

The MVP supports `/?to=GuestName`. For production security, use `/?to=unique-guest-name&token=public-token`; the URL name is only a display value, not a credential. Tokens must be validated server-side.

## 7. Metadata, SEO, and OpenGraph

- Use `generateMetadata` for dynamic titles and descriptions.
- Example title: `Wedding Invitation {Couple Name} for {Guest Name}`.
- Provide an event `og:image` or a dynamic image with the guest name when possible.
- Do not put bank account information, private tokens, or sensitive data in metadata.
- Provide a canonical URL and fallback metadata when `to` is unavailable.
- Use `Event` JSON-LD when event details are complete.
- Admin pages, tokens, and API endpoints must not be indexed.
- Ensure OpenGraph previews work with WhatsApp and social media links.

## 8. Non-Functional Requirements

### Mobile-first and accessibility

- Start at approximately 320px and scale to tablet/desktop.
- Prevent horizontal overflow.
- Interactive controls should ideally have a minimum 44px touch target.
- Use semantic HTML, structured headings, alt text, form labels, focus states, and sufficient contrast.

### Performance and assets

- Use `next/image`, WebP/AVIF, responsive sizing, and lazy loading.
- Below-the-fold gallery/video must not block the initial load.
- Videos use a poster image and do not autoplay with sound.
- Compress audio and do not make it a requirement for the main render.
- Use caching/CDN or Supabase Storage image transformations.
- Target good Core Web Vitals over 4G: fast LCP, low CLS, and responsive form interactions.

### Audio

- Do not rely on autoplay without user interaction.
- The Open Invitation click serves as the user gesture to start audio.
- Always provide mute/unmute and a manual fallback.
- Audio failure must not break the application.

### Security, privacy, and reliability

- Validate on client and server, sanitize output, use RLS, rate limiting, and spam prevention.
- Keep secrets only in the server environment.
- Minimize personal data storage and provide admin deletion controls.
- Show loading/error/success states for all network operations.
- RSVP operations must be idempotent.
- Use error monitoring without sending message contents or bank data to analytics.

### Browser support

Support the latest Chrome, Safari, Firefox, and Edge, with priority testing on Android Chrome and iOS Safari. Clipboard, audio, Maps, and Calendar must have fallbacks when browser APIs are unavailable.

## 9. MVP Acceptance Criteria

1. The public page works with and without `to`.
2. The guest name is displayed dynamically and safely.
3. The cover, open button, background music, audio controls, profile, love story, event details, countdown, gallery, and digital gifts are available.
4. Maps and Calendar generate correct links.
5. Guests can create/update an RSVP and submit a message.
6. The public only sees approved messages.
7. Admins can log in, manage guests, create links, copy WhatsApp templates, view statistics, and moderate messages.
8. RLS is applied and secret keys are not exposed.
9. The page is responsive and has dynamic OpenGraph metadata.

## 10. Development Priorities

### Phase 1 — Foundation and public page

Set up Next.js/Tailwind/Supabase, schema and RLS, layout, cover, profile, love story, event details, and countdown.

### Phase 2 — Guest interactions

RSVP, guestbook, moderation status, gallery, background music, Maps, Calendar, and digital gifts.

### Phase 3 — Admin

Supabase Auth, statistics dashboard, guest CRUD, link generator/WhatsApp template, and message moderation.

### Phase 4 — Optimization and release

Optimize images/audio/video, SEO/OpenGraph, mobile and accessibility testing, security, performance, and monitoring.
