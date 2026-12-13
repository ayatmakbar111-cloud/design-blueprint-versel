# Tafsal / تفصال

An Arabic-first, bilingual made-to-measure fashion store for women in Kuwait, with custom outfit design, measurement visits, demo checkout, and store administration.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm --filter @workspace/tafsal run dev` — store frontend (managed workflow provides its port and base path)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `node artifacts/api-server/seed.mjs` — explicit development seed; creates missing catalog pieces and an admin only if none exists. Displays a random password once; never runs at startup.
- `node --test artifacts/api-server/tests/store.test.mjs` — API integration checks against the running development preview; removes the records it creates.
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/tafsal/` — customer storefront and admin UI
- `artifacts/api-server/src/routes/` — account, catalog, orders, and protected upload endpoints
- `lib/api-spec/openapi.yaml` — API source of truth; regenerate clients after changing
- `lib/db/src/schema/store.ts` — PostgreSQL store schema

## Architecture decisions

- Supabase Auth owns registration, sign-in, and browser sessions. Do not backfill or write authentication/profile data to the Replit users table; only read-link verified emails to existing legacy roles and order history. Store profile, favorites, and measurements in Supabase Auth user metadata.
- KNET and card payments are demo-only, not real payment processing. Do not imply that orders were paid or that live payments are enabled.
- Product images must remain named blush placeholders until the owner supplies photos. Hero editorial imagery is not product photography.
- Uploaded photo bytes use durable App Storage; PostgreSQL stores metadata, not image bytes. Only admins can request uploads.
- Shipping is free strictly above 50 KD; exactly 50 KD still has a 2 KD fee.

## Product

Arabic and English shopping, made-to-measure designs, saved measurements, home measurement bookings, persistent guest bags, favorites, demo orders, customer order tracking, and role-restricted product and order management.

## User preferences

Arabic is the default language and direction. Use Kuwaiti-friendly Arabic addressed to women. Preserve the supplied plum/blush brand identity and six starting catalog pieces.

## Gotchas

_Populate as you build — sharp edges, "always run X before Y" rules._

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
