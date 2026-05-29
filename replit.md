# کتێبخانەی کوردی — Kurdish Book Store

A full-stack Kurdish-language (Sorani) RTL book store where readers can browse, purchase physical books via WhatsApp, and read free PDF books.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/bookstore run dev` — run the frontend (port 19990)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string (auto-provisioned)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Tailwind CSS, Framer Motion, Wouter routing
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)
- Font: Noto Sans Arabic (Kurdish/RTL support)

## Where things live

- `lib/api-spec/openapi.yaml` — API contract (source of truth)
- `lib/db/src/schema/books.ts` — books table schema
- `artifacts/api-server/src/routes/books.ts` — all book API routes
- `artifacts/bookstore/src/pages/` — Home, BookDetail, Admin pages
- `artifacts/bookstore/src/components/book/` — BookCard, BookForm components
- `artifacts/bookstore/src/index.css` — Theme (deep teal + gold), Noto Sans Arabic font

## Architecture decisions

- RTL layout enforced via `dir="rtl"` on `<html>` and Noto Sans Arabic font
- Entire UI strictly in Kurdish Sorani language
- Physical books → WhatsApp purchase link with encoded Kurdish message
- Free PDF books → direct browser tab opening of PDF URL
- Admin dashboard at `/admin` (no auth) for adding/editing/deleting books
- DB uses Drizzle ORM with IF NOT EXISTS (drizzle-kit push) — never drops data

## Product

- Book catalog with cover image, title, author, short description
- Category filter: all / physical (for sale) / free PDF
- Search by title or author
- Physical book "Buy via WhatsApp" button (کڕین لەڕێگەی وەتسئەپ)
- PDF book "Read Free" button (خوێندنەوەی بەخۆڕایی)
- Admin dashboard for full CRUD management of books
- Catalog stats (total, physical, pdf counts)

## User preferences

- Language: Kurdish Sorani (entire UI)
- Layout: RTL (Right-to-Left)
- WhatsApp number: 9647739790043

## Gotchas

- Always run `pnpm --filter @workspace/api-spec run codegen` after OpenAPI changes
- Always run `pnpm run typecheck:libs` after changing `lib/db` schema
- Google Font import must be FIRST line in `index.css` (before `@import "tailwindcss"`)

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
