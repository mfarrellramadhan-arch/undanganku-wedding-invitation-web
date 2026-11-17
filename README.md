# Digital Wedding Invitation

The project foundation uses Next.js App Router, TypeScript, Tailwind CSS, and Supabase-ready environment variables.

## Requirements

- Node.js 20+
- pnpm 11+

## Development

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000 in a browser.

## Verification

```bash
pnpm tsc --noEmit
pnpm lint
pnpm build
```

Copy `.env.example` to `.env.local` for local Supabase configuration. Never commit `.env` or `.env.local` files.
