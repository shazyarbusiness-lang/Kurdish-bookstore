# کتێبخانەی کوردی — Kurdish Book Store

A full-stack Kurdish-language (Sorani) RTL book store. Readers browse the catalog, buy physical books via WhatsApp, and read free PDFs. A hidden, login-protected admin panel manages the entire catalog.

---

## Table of Contents

1. [Tech Stack Overview](#1-tech-stack-overview)
2. [Configuration & Secrets](#2-configuration--secrets)
3. [Database Persistence](#3-database-persistence)
4. [Push to GitHub](#4-push-to-github)
5. [Deploy on DigitalOcean App Platform](#5-deploy-on-digitalocean-app-platform)
6. [Deploy on a DigitalOcean Droplet (VPS) with PM2 + Nginx](#6-deploy-on-a-digitalocean-droplet-vps-with-pm2--nginx)
7. [Custom Domain & SSL](#7-custom-domain--ssl)

---

## 1. Tech Stack Overview

```
Browser
  └─▶ React 18 + Vite  (static frontend — served by Nginx or App Platform CDN)
        └─▶ /api/*  (reverse-proxied to Node.js)
              └─▶ Express 5 on Node.js 24  (REST API + session auth)
                    └─▶ PostgreSQL  (Drizzle ORM — never drops data)
```

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, Wouter, Framer Motion |
| API | Express 5, Node.js 24, express-session |
| Database | PostgreSQL via Drizzle ORM |
| Validation | Zod (server) + generated OpenAPI hooks (client) |
| Auth | Server-side session cookie, credentials stored in env vars |

**How the two services connect in production:**
- The API server runs as a Node.js process on port `8080`.
- Nginx (or App Platform's routing) proxies every request starting with `/api/` to that process.
- Everything else is served as static files from the Vite build output (`artifacts/bookstore/dist/`).

---

## 2. Configuration & Secrets

Every sensitive value is read from **environment variables**. Never hard-code them.

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | ✅ | Full PostgreSQL connection string (`postgres://user:pass@host:5432/db`) |
| `SESSION_SECRET` | ✅ | Long random string to sign session cookies. Generate: `openssl rand -hex 32` |
| `ADMIN_USERNAME` | ✅ | Username for the `/admin` login screen |
| `ADMIN_PASSWORD` | ✅ | Password for the `/admin` login screen |
| `NODE_ENV` | ✅ | Must be `production` on the server (enables secure cookies, disables dev logs) |
| `PORT` | optional | API server port — defaults to `8080` |

---

## 3. Database Persistence

### Your database options

**Option A — Keep the Replit PostgreSQL database (easiest)**

Your current `DATABASE_URL` secret already points to the PostgreSQL database provisioned by Replit. This is a real Postgres server — you can copy the connection string from the Replit Secrets tab and paste it directly into DigitalOcean's environment variable panel. No migration needed.

> To find it: Replit workspace → Secrets tab → copy the value of `DATABASE_URL`.

**Option B — DigitalOcean Managed PostgreSQL (recommended for production)**

1. In the DigitalOcean dashboard → **Databases** → **Create Database** → choose **PostgreSQL**.
2. Select the same datacenter region as your Droplet or App.
3. After creation, copy the **Connection String** (URI format).
4. Use that URI as your `DATABASE_URL` in DigitalOcean's environment variable panel.
5. Run the schema migration once (see below).

### Applying the schema to a new database

Run this **once** after pointing to a new database. It creates all tables safely:

```bash
DATABASE_URL="your-new-connection-string" pnpm --filter @workspace/db run push
```

Drizzle uses `CREATE TABLE IF NOT EXISTS` — it will **never drop or truncate** existing tables or data. You can run this command as many times as you like with zero risk.

---

## 4. Push to GitHub

### Step 1 — Create a new GitHub repository

1. Go to [github.com/new](https://github.com/new).
2. Name it (e.g., `kurdish-bookstore`), set it to **Private**, and click **Create repository**.
3. Do **not** initialize with a README — keep it empty.

### Step 2 — Open the Replit Shell tab and run

```bash
# Initialize git (if not already done)
git init
git add .
git commit -m "initial commit: Kurdish Book Store"

# Add your GitHub repo as the remote
git remote add origin https://github.com/YOUR_USERNAME/kurdish-bookstore.git

# Push
git branch -M main
git push -u origin main
```

> If prompted for credentials, use your GitHub username and a **Personal Access Token** (PAT) as the password. Create one at: GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic) → Generate new token (select `repo` scope).

### Step 3 — Verify on GitHub

Open your repository URL — all project files should now be visible.

---

## 5. Deploy on DigitalOcean App Platform

App Platform is the easiest path — DigitalOcean builds and runs everything automatically.

### Step 1 — Create a new App

1. DigitalOcean dashboard → **App Platform** → **Create App**.
2. Choose **GitHub** as the source → select your `kurdish-bookstore` repository → select the `main` branch.
3. Click **Next**.

### Step 2 — Configure the two components

App Platform will auto-detect components. You need **two**:

#### Component 1 — API (Web Service)

| Setting | Value |
|---|---|
| Name | `api` |
| Source directory | `artifacts/api-server` |
| Build command | `cd ../.. && pnpm install --frozen-lockfile && pnpm run typecheck:libs && pnpm --filter @workspace/api-server run build` |
| Run command | `node --enable-source-maps ./dist/index.mjs` |
| HTTP port | `8080` |
| HTTP routes | `/api` |

#### Component 2 — Frontend (Static Site)

| Setting | Value |
|---|---|
| Name | `frontend` |
| Source directory | `artifacts/bookstore` |
| Build command | `cd ../.. && pnpm install --frozen-lockfile && pnpm run typecheck:libs && pnpm --filter @workspace/bookstore run build` |
| Output directory | `dist` |
| HTTP routes | `/` |

### Step 3 — Add environment variables

In the **api** component's settings, add all required env vars:

```
DATABASE_URL    = <your postgres connection string>
SESSION_SECRET  = <run: openssl rand -hex 32>
ADMIN_USERNAME  = <your chosen username>
ADMIN_PASSWORD  = <your chosen strong password>
NODE_ENV        = production
```

### Step 4 — Deploy

Click **Create Resources**. DigitalOcean will:
- Clone your repo
- Run the build commands
- Start the API service
- Publish the frontend to a CDN
- Issue a free HTTPS certificate

The live URL appears in the App dashboard (e.g., `https://kurdish-bookstore-abc12.ondigitalocean.app`).

### Step 5 — Run the DB migration once

After the first deploy, open the **Console** tab for the `api` component and run:

```bash
pnpm --filter @workspace/db run push
```

---

## 6. Deploy on a DigitalOcean Droplet (VPS) with PM2 + Nginx

This method gives you full control and is more cost-effective at scale.

### Step 1 — Create a Droplet

1. DigitalOcean dashboard → **Droplets** → **Create Droplet**.
2. **Image:** Ubuntu 24.04 LTS
3. **Size:** Basic — `$6/mo` (1 vCPU, 1 GB RAM) is sufficient to start.
4. **Authentication:** SSH key (upload your public key) — safer than a password.
5. Click **Create Droplet** and note the IP address.

### Step 2 — SSH into the Droplet

```bash
ssh root@YOUR_DROPLET_IP
```

### Step 3 — Install dependencies

```bash
# Update system packages
apt update && apt upgrade -y

# Install Node.js 22 (LTS)
curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
apt install -y nodejs

# Install pnpm
npm install -g pnpm

# Install PM2 (process manager)
npm install -g pm2

# Install Nginx
apt install -y nginx

# Install Git
apt install -y git
```

### Step 4 — Clone your repository

```bash
mkdir -p /var/www
cd /var/www
git clone https://github.com/YOUR_USERNAME/kurdish-bookstore.git
cd kurdish-bookstore
```

### Step 5 — Set environment variables

Create a `.env` file that PM2 will load (this file stays on the server only — never commit it):

```bash
cat > /var/www/kurdish-bookstore/.env << 'EOF'
NODE_ENV=production
PORT=8080
DATABASE_URL=postgres://user:password@host:5432/dbname
SESSION_SECRET=replace-with-output-of-openssl-rand-hex-32
ADMIN_USERNAME=your_admin_username
ADMIN_PASSWORD=your_strong_password
EOF

chmod 600 /var/www/kurdish-bookstore/.env
```

### Step 6 — Install dependencies and build

```bash
cd /var/www/kurdish-bookstore

# Install all workspace dependencies
pnpm install --frozen-lockfile

# Build shared libs first, then all packages
pnpm run typecheck:libs
pnpm --filter @workspace/api-server run build
pnpm --filter @workspace/bookstore run build
```

### Step 7 — Apply the database schema

```bash
# Run once — creates tables if they don't exist
pnpm --filter @workspace/db run push
```

### Step 8 — Start the API server with PM2

The `ecosystem.config.js` file is already included in the project root:

```bash
cd /var/www/kurdish-bookstore

# Load the .env file into the environment, then start PM2
export $(cat .env | xargs)
pm2 start ecosystem.config.js

# Save PM2 process list so it survives reboots
pm2 save

# Enable PM2 to start on system boot
pm2 startup
# Run the command that pm2 startup prints out
```

Verify the API is running:

```bash
pm2 status
curl http://localhost:8080/api/healthz
# Should return: {"status":"ok"}
```

### Step 9 — Configure Nginx

Copy the included `nginx.conf` to Nginx's sites directory:

```bash
# Copy the config (replace your-domain.com with your actual domain)
cp /var/www/kurdish-bookstore/nginx.conf /etc/nginx/sites-available/kurdish-bookstore

# Edit the file and replace 'your-domain.com' with your real domain
nano /etc/nginx/sites-available/kurdish-bookstore

# Enable the site
ln -s /etc/nginx/sites-available/kurdish-bookstore /etc/nginx/sites-enabled/

# Remove the default Nginx page
rm -f /etc/nginx/sites-enabled/default

# Test the config
nginx -t

# Reload Nginx
systemctl reload nginx
```

Your site is now live at `http://YOUR_DROPLET_IP`.

### Step 10 — Set up free SSL with Certbot

```bash
apt install -y certbot python3-certbot-nginx

certbot --nginx -d your-domain.com -d www.your-domain.com
```

Certbot automatically:
- Obtains a free Let's Encrypt certificate
- Edits `nginx.conf` to enable HTTPS
- Sets up auto-renewal

Test renewal works:

```bash
certbot renew --dry-run
```

---

## 7. Custom Domain & SSL

### Point your domain to DigitalOcean

Log in to your domain registrar (GoDaddy, Namecheap, Cloudflare, etc.) and create these DNS records:

| Type | Name | Value | TTL |
|---|---|---|---|
| `A` | `@` | `YOUR_DROPLET_IP` | 3600 |
| `A` | `www` | `YOUR_DROPLET_IP` | 3600 |

If using **App Platform** instead of a Droplet, follow these steps:

1. App Platform dashboard → your app → **Settings** → **Domains** → **Add Domain**.
2. App Platform shows you a `CNAME` value to create at your registrar.
3. Create the CNAME record, wait for DNS to propagate (5 min – 48 hours).
4. App Platform provisions the HTTPS certificate automatically.

### Check DNS propagation

Use [dnschecker.org](https://dnschecker.org) — enter your domain and wait until all locations show your IP.

---

## Updating the Site After Code Changes

### On a Droplet

```bash
cd /var/www/kurdish-bookstore

# Pull latest code
git pull origin main

# Rebuild
pnpm install --frozen-lockfile
pnpm run typecheck:libs
pnpm --filter @workspace/api-server run build
pnpm --filter @workspace/bookstore run build

# Apply any DB schema changes
pnpm --filter @workspace/db run push

# Reload the API server (zero-downtime)
pm2 reload kurdish-bookstore-api
```

### On App Platform

Push to the `main` branch on GitHub — App Platform redeploys automatically.

---

## Quick Reference

### Admin Panel

| Item | Value |
|---|---|
| URL | `/admin` (hidden from public navigation) |
| Default username | Set via `ADMIN_USERNAME` env var |
| Default password | Set via `ADMIN_PASSWORD` env var |
| Session duration | 8 hours |

### Key Build Commands

```bash
pnpm install --frozen-lockfile          # Install all dependencies
pnpm run typecheck:libs                 # Build shared TypeScript libs
pnpm --filter @workspace/api-server run build   # Build API server → artifacts/api-server/dist/
pnpm --filter @workspace/bookstore run build    # Build frontend  → artifacts/bookstore/dist/
pnpm --filter @workspace/db run push            # Apply DB schema (safe, never drops data)
```

### Files Included for Deployment

| File | Purpose |
|---|---|
| `ecosystem.config.js` | PM2 process config for the API server |
| `nginx.conf` | Nginx reverse proxy + static file server config |

### Project Structure

```
artifacts/
  api-server/          — Express API (builds to dist/index.mjs)
    src/routes/        — Book CRUD + admin auth routes
    src/middleware/    — Session guard for admin routes
  bookstore/           — React frontend (builds to dist/)
    src/pages/         — Home, BookDetail, Admin, AdminLogin
    src/components/    — BookCard, BookForm, AdminGuard, Navbar
lib/
  api-spec/            — OpenAPI contract (source of truth)
  api-client-react/    — Generated TanStack Query hooks
  api-zod/             — Generated Zod validation schemas
  db/                  — Drizzle ORM schema + DB client
ecosystem.config.js    — PM2 config (Droplet deployment)
nginx.conf             — Nginx config (Droplet deployment)
```
