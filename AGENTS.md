# Project Guidelines

## Overview

This repository contains the product requirements and future implementation for a digital wedding invitation website.

## Planned Stack

- Next.js with the App Router
- Tailwind CSS
- Supabase PostgreSQL and Supabase Auth

## Development Principles

- Keep the guest experience mobile-first, accessible, and fast.
- Treat personalized guest URL values as untrusted input and escape them before rendering.
- Keep sensitive operations and Supabase service-role credentials on the server.
- Apply Supabase Row Level Security to all application tables.
- Validate and sanitize user input on both the client and server.
- Preserve the requirements in `PRD.md` when implementing features.

## Verification

Before submitting implementation changes, verify the relevant user flows, responsive layouts, RSVP behavior, message moderation, metadata/OpenGraph output, and Supabase security policies.
