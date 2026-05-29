# کتێبخانەی کوردی — Kurdish Book Store

A full-stack Kurdish-language (Sorani) RTL book store. Readers can browse the catalog, purchase physical books via WhatsApp, and read free PDF books. A protected admin panel lets you manage the entire catalog.

---

## 1. Tech Stack Overview

```
Browser
  └─▶ React (Vite) — Frontend UI
        └─▶ /api/* — All API calls via shared reverse proxy
              └─▶ Express 5 (Node.js) — REST API server
                    └─▶ PostgreSQL — Persistent database (Drizzle ORM)
```

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React 18 + Vite + Tailwind CSS | RTL Kurdish UI, Wouter routing, Framer Motion |
| API | Express 5 (Node.js 24) | REST endpoints, session auth, validation |
| Database | PostgreSQL + Drizzle ORM | Book catalog, safe schema migrations |
| API contract | OpenAPI 3.1 + Orval codegen | Type-safe hooks and Zod schemas shared across layers |
| Auth | express-session + env var credentials | Admin panel login/logout, HTTP-only session cookie |

**How they connect:**

- Both the frontend and API server run as separate processes but are served under the **same domain** through Replit's built-in reverse proxy. The frontend lives at `/` and the API at `/api`. This means cookies and relative URLs work seamlessly with zero CORS configuration.
- The API server connects to PostgreSQL exclusively via the `DATABASE_URL` environment variable — never a hard-coded host or password.
- Drizzle ORM uses `drizzle-kit push` to apply schema changes safely. It creates tables with `IF NOT EXISTS` and **never drops or truncates existing data**.

---

## 2. Configuration & Secrets

All sensitive values are stored as Replit Secrets (encrypted environment variables). The app will refuse to run correctly if any of these are missing.

### How to set them in Replit

1. In the Replit workspace, click the **Secrets** tab (padlock icon) in the left sidebar.
2. Click **+ New Secret** for each variable below.
3. Enter the exact key name and value, then click **Add Secret**.

### Required Variables

| Variable | Description | Where to get it |
|---|---|---|
| `DATABASE_URL` | Full PostgreSQL connection string | Auto-provisioned by Replit — already set. Do **not** change this manually. |
| `SESSION_SECRET` | Long random string used to sign session cookies | Already set by Replit. If missing, generate one with: `openssl rand -hex 32` |
| `ADMIN_USERNAME` | Username for the admin panel login | You choose — default is `admin` |
| `ADMIN_PASSWORD` | Password for the admin panel login | You choose — default is `kurdistan2024!` |

> **Security note:** Change `ADMIN_USERNAME` and `ADMIN_PASSWORD` to strong, unique values before going live. These are the only credentials protecting the admin dashboard.

### Optional Variables

| Variable | Default | Description |
|---|---|---|
| `NODE_ENV` | `development` | Set to `production` automatically during deployment |
| `LOG_LEVEL` | `info` | Pino log level (`debug`, `info`, `warn`, `error`) |

---

## 3. Database Persistence

### How the schema is managed

The database schema lives in `lib/db/src/schema/books.ts`. Drizzle ORM manages all table definitions.

**Tables created:**

- `books` — stores all book records (id, title, author, description, type, cover_image, pdf_url, created_at, updated_at)

### Why your data is never lost

Drizzle uses `drizzle-kit push` which **only adds** new columns or tables. It never:
- Drops existing tables
- Truncates data
- Removes columns that still have data

This means you can safely:
- Restart the server
- Redeploy to production
- Attach a custom domain
- Scale up/down instances

...and **all your book data will remain intact** every single time.

### If you ever need to apply schema changes manually

```bash
pnpm --filter @workspace/db run push
```

Run this from the Replit Shell tab after modifying `lib/db/src/schema/books.ts`.

---

## 4. Deployment Steps

Replit handles the full build, hosting, and HTTPS certificate automatically.

### Step 1 — Verify your secrets are set

Before deploying, confirm all four secrets are present in the **Secrets** tab:
- `DATABASE_URL` ✓
- `SESSION_SECRET` ✓
- `ADMIN_USERNAME` ✓
- `ADMIN_PASSWORD` ✓

### Step 2 — Open the Deploy panel

1. Click the **Deploy** button at the top of the Replit workspace.
2. You will see two deployment options:

| Option | Best for |
|---|---|
| **Autoscale** | Sites with variable traffic — scales to zero when idle, costs less |
| **Reserved VM** | Always-on sites — stays live 24/7, predictable performance |

For a book store that needs to always be available, **Reserved VM** is recommended.

### Step 3 — Configure the deployment

- **Machine size:** The `0.5 vCPU / 512 MB` tier is sufficient to start.
- **Run command:** Replit fills this in automatically from the project configuration. Do not change it.
- Leave all other settings at their defaults.

### Step 4 — Click Deploy

Replit will:
1. Build the React frontend (`pnpm run build`)
2. Bundle the Express API server
3. Start both services behind the proxy
4. Issue a free HTTPS certificate
5. Give you a live URL like `https://your-project-name.replit.app`

The first deployment takes 2–4 minutes. Subsequent deployments are faster.

### Step 5 — Verify the deployment

Open the `.replit.app` URL and confirm:
- [ ] The home page loads with the book catalog
- [ ] Visiting `/admin` shows the login screen
- [ ] Logging in with your credentials works
- [ ] Books can be added, edited, and deleted

---

## 5. Custom Domain Setup

You can attach any domain you own to your Replit deployment.

### Step 1 — Add the domain in Replit

1. Go to the **Deploy** panel → **Custom domains** tab.
2. Click **Add domain** and type your domain (e.g., `kurdishbooks.com` or `www.kurdishbooks.com`).
3. Replit will show you the **DNS records** you need to create at your domain provider.

### Step 2 — Create DNS records at your domain provider

Log in to your domain registrar (GoDaddy, Namecheap, Cloudflare, etc.) and add the following records:

#### For a root domain (e.g., `kurdishbooks.com`)

| Type | Name | Value | TTL |
|---|---|---|---|
| `A` | `@` | *(IP address shown by Replit)* | 3600 |

#### For a www subdomain (e.g., `www.kurdishbooks.com`)

| Type | Name | Value | TTL |
|---|---|---|---|
| `CNAME` | `www` | `your-project.replit.app` | 3600 |

> **Tip:** Use the exact IP address and target hostname that Replit displays — they may differ from the examples above.

### Step 3 — Wait for DNS propagation

DNS changes take **5 minutes to 48 hours** to propagate globally. You can check progress at [https://dnschecker.org](https://dnschecker.org).

### Step 4 — Confirm HTTPS is active

Once DNS resolves, Replit automatically provisions a **free TLS/SSL certificate** (via Let's Encrypt). Your site will be accessible at `https://yourdomain.com` with the padlock icon in the browser.

### Step 5 — Verify admin panel works on custom domain

Visit `https://yourdomain.com/admin` — you should see the Kurdish login screen. Log in and confirm the admin panel loads correctly.

> **Session cookies on custom domains:** The app sets `secure: true` on session cookies when `NODE_ENV=production`, which Replit sets automatically. This means sessions are always encrypted over HTTPS on your custom domain.

---

## Quick Reference

### Admin Panel

| Item | Value |
|---|---|
| URL | `/admin` (hidden from public navigation) |
| Default username | `admin` |
| Default password | `kurdistan2024!` |
| Session duration | 8 hours |

### Key Commands (run in Replit Shell)

```bash
# Apply DB schema changes (dev only)
pnpm --filter @workspace/db run push

# Regenerate API hooks after OpenAPI changes
pnpm --filter @workspace/api-spec run codegen

# Full typecheck across all packages
pnpm run typecheck
```

### File Structure

```
artifacts/
  api-server/          — Express API server
    src/routes/        — Book CRUD + auth routes
    src/middleware/    — Admin session guard
  bookstore/           — React frontend
    src/pages/         — Home, BookDetail, Admin, AdminLogin
    src/components/    — BookCard, BookForm, AdminGuard, Navbar
lib/
  api-spec/            — OpenAPI contract (source of truth)
  api-client-react/    — Generated TanStack Query hooks
  api-zod/             — Generated Zod validation schemas
  db/                  — Drizzle ORM schema + DB client
```
