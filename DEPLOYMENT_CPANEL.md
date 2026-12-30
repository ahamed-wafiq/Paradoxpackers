# Deploying ParadoxPackers on cPanel Shared Hosting (HostMarket Setup Node.js App + MySQL)

This guide explains how to deploy **Paradox Packers and Movers** as a **single Next.js Node.js application** on HostMarket (or any CloudLinux cPanel hosting) using **Setup Node.js App** and **cPanel MySQL® Databases**.

There is no separate Express backend to deploy—both the website and `/api/*` endpoints run inside one Node.js process via **`server.js`**.

---

## 1. Required Node.js Version

- **Recommended:** **Node.js 20.x LTS** or **Node.js 22.x LTS** (minimum Node.js 18.18+ required by Next.js 15).
- In cPanel → **Setup Node.js App**, choose **20.x** (or **22.x** if available on your HostMarket plan).

---

## 2. Required Environment Variables

Configure these in cPanel → **Setup Node.js App** → **Environment Variables** (recommended, keeps secrets out of files) or inside a `.env` file in the Application Root (never commit `.env` to GitHub).

| Variable | Required | Description / Example |
| --- | --- | --- |
| `NODE_ENV` | Yes | Set to `production` |
| `MYSQL_HOST` | Yes | Usually `localhost` on cPanel (verify with HostMarket database host details) |
| `MYSQL_PORT` | Yes | `3306` |
| `MYSQL_DATABASE` | Yes | `paradox879_paradox_packers` |
| `MYSQL_USER` | Yes | `paradox879_paradox_app` |
| `MYSQL_PASSWORD` | Yes | Password for `paradox879_paradox_app` |
| `GOOGLE_SCRIPT_URL` | Optional | Deployed Google Apps Script Web App URL (`https://script.google.com/macros/s/.../exec`) |
| `GOOGLE_SCRIPT_SECRET` | Optional | Shared secret token verified by your Google Apps Script handler (never prefixed with `NEXT_PUBLIC_`) |
| `OWNER_EMAIL` | Optional | Business email where SMTP booking & contact alerts are sent |
| `SMTP_HOST` | Optional | SMTP host, e.g. `smtp.gmail.com` or your cPanel mail server |
| `SMTP_PORT` | Optional | `587` (STARTTLS) or `465` (SSL) |
| `SMTP_SECURE` | Optional | `false` for port `587`, `true` for port `465` |
| `SMTP_USER` | Optional | SMTP login email / username |
| `SMTP_PASS` | Optional | SMTP password or Gmail App Password |
| `EMAIL_FROM` | Optional | Sender header, e.g. `"Paradox Packers and Movers <info@yourdomain.com>"` |
| `NEXT_PUBLIC_EMAILJS_SERVICE_ID` | Optional | Client-side EmailJS fallback service ID (only if not using SMTP) |
| `NEXT_PUBLIC_EMAILJS_TEMPLATE_ID` | Optional | EmailJS template ID |
| `NEXT_PUBLIC_EMAILJS_PUBLIC_KEY` | Optional | EmailJS public key |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Optional | Google Maps Embed API key (if not using an iframe embed URL in `src/config/business.js`) |

> **Important:** Do **not** set `PORT` manually in cPanel unless HostMarket instructs you to—cPanel Phusion Passenger assigns `process.env.PORT` automatically, and `server.js` reads it directly.

---

## 3. GitHub Deployment Instructions

1. In cPanel, open **Git™ Version Control** (or connect via **Terminal** / SSH).
2. Click **Create**, set **Clone URL** to `https://github.com/ahamed-wafiq/Paradoxpackers.git`.
3. Set **Repository Path** to a folder **outside** `public_html` (recommended so `.env` and source files are never directly exposed as static files), for example:
   - `/home/<cpanel-username>/paradoxpackers`
4. Click **Create** to clone the `main` branch.

---

## 4. cPanel MySQL® Database & Schema Setup

1. In cPanel → **Databases** → **MySQL® Databases**:
   - Ensure database `paradox879_paradox_packers` exists.
   - Ensure user `paradox879_paradox_app` exists and is added to `paradox879_paradox_packers` with **ALL PRIVILEGES**.
   - Note the MySQL host shown in cPanel (typically `localhost`).
2. Create the required tables (`bookings` and `contacts`) using **either** method:
   - **Option A (Node.js script via cPanel Terminal, after `npm ci`):**
     ```bash
     source /home/<cpanel-username>/nodevenv/paradoxpackers/20/bin/activate
     cd /home/<cpanel-username>/paradoxpackers
     npm run db:init
     ```
   - **Option B (phpMyAdmin):**
     Open cPanel → **phpMyAdmin**, select `paradox879_paradox_packers`, open the **Import** or **SQL** tab, and run the contents of `database/schema.sql`.

---

## 5. cPanel Application Root & URL Configuration

Open cPanel → **Software** → **Setup Node.js App** → **Create Application** and configure:

- **Node.js version:** `20.x` (or `22.x`)
- **Application mode:** `Production`
- **Application root:** `paradoxpackers` (relative to `/home/<cpanel-username>/`, matching the folder where you cloned the repo)
- **Application URL:** Select your domain (leave the URI path blank `/` so it serves at the root domain)
- **Application startup file:** `server.js`
- **Passenger log file (optional):** `/home/<cpanel-username>/logs/paradoxpackers.log`

Click **Create**.

> **Note:** Make sure `public_html` does not contain an old `index.html` or conflicting `.htaccess` rules that override Passenger routing for your domain.

---

## 6. Dependency Installation Commands

In cPanel **Setup Node.js App**:
1. Click **Stop App** before installing/building on shared hosting to save RAM.
2. In cPanel **Terminal** / SSH using the virtual environment activation command shown at the top of Setup Node.js App:
   ```bash
   source /home/<cpanel-username>/nodevenv/paradoxpackers/20/bin/activate
   cd /home/<cpanel-username>/paradoxpackers
   npm ci
   ```
   *(Full `npm ci` / `npm install` is needed so `tailwindcss`, `postcss`, and `autoprefixer` are available for `npm run build`.)*

---

## 7. Production Build Commands

Run the CloudLinux-optimized single-worker Webpack production build (`experimental.cpus: 1` and `experimental.webpackMemoryOptimizations: true` are already configured in `next.config.mjs`):

```bash
source /home/<cpanel-username>/nodevenv/paradoxpackers/20/bin/activate
cd /home/<cpanel-username>/paradoxpackers
npm run build
```

> If CloudLinux RAM limits still constrain the build, run:
> `NODE_OPTIONS="--max-old-space-size=1536" npm run build`

---

## 8. Exact Startup File & Application Restart

- **Startup file:** `server.js` (in `/home/<cpanel-username>/paradoxpackers/server.js`)
- `package.json` sets `"main": "server.js"` and `"start": "node server.js"`.

After completing `npm ci`, `npm run db:init`, `npm run build`, and saving all **Environment Variables** in Setup Node.js App:

1. Return to cPanel → **Setup Node.js App**.
2. Click **Start App** (or **Restart**).
3. Verify the live site and database:
   - Visit `https://yourdomain.com`
   - Visit `https://yourdomain.com/api/health` — confirm JSON returns `"status":"ok"` and `"database":"connected"`.

*(Via Terminal, you can also trigger a Passenger restart with `mkdir -p tmp && touch tmp/restart.txt`.)*

---

## 9. SSL and Domain Configuration

1. Point your domain's DNS (`A` record / nameservers) to your HostMarket cPanel server.
2. In cPanel → **SSL/TLS Status**, select your domain (and `www` subdomain) and click **Run AutoSSL**.
3. In cPanel → **Domains**, ensure **Force HTTPS Redirect** is enabled.
4. Update `siteUrl` in `src/config/business.js` from `https://paradoxpackers.example.com` to `https://yourdomain.com` so canonical URLs, JSON-LD, `sitemap.xml`, and `robots.txt` match your live domain.

---

## 10. Future GitHub Update Workflow

Whenever you push new changes to GitHub:

1. Open cPanel → **Git™ Version Control** → **Manage** → **Pull or Deploy** → click **Update from Remote** (or run `git pull origin main` in cPanel Terminal).
2. In cPanel Terminal, activate the Node environment and run:
   ```bash
   source /home/<cpanel-username>/nodevenv/paradoxpackers/20/bin/activate
   cd /home/<cpanel-username>/paradoxpackers
   npm ci
   npm run db:init
   npm run build
   ```
3. In cPanel → **Setup Node.js App**, click **Restart**.
4. Verify `https://yourdomain.com/api/health` returns `"status":"ok"` and `"database":"connected"`.
