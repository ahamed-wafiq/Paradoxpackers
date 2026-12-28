# Deploying ParadoxPackers on cPanel Shared Hosting (HostMarket Setup Node.js App)

This guide explains how to deploy **Paradox Packers and Movers** as a **single Next.js Node.js application** on HostMarket (or any cPanel hosting) using **Setup Node.js App** and **MongoDB Atlas**.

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
| `MONGODB_URI` | Yes | Your MongoDB Atlas connection string (`mongodb+srv://...`) |
| `OWNER_EMAIL` | Optional | Business email where booking & contact alerts are sent |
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
2. Click **Create**, set **Clone URL** to your GitHub repository URL (`https://github.com/ahamed-wafiq/Paradoxpackers.git`).
3. Set **Repository Path** to a folder **outside** `public_html` (recommended so `.env` and source files are never directly exposed as static files), for example:
   - `/home/<cpanel-username>/paradoxpackers`
4. Click **Create** to clone the `main` branch.

*(Alternatively, upload the repository ZIP to `/home/<cpanel-username>/paradoxpackers` via cPanel File Manager, excluding `node_modules` and `.next`.)*

---

## 4. cPanel Application Root & URL Configuration

Open cPanel → **Software** → **Setup Node.js App** → **Create Application** and configure:

- **Node.js version:** `20.x` (or `22.x`)
- **Application mode:** `Production`
- **Application root:** `paradoxpackers` (relative to `/home/<cpanel-username>/`, matching the folder where you cloned the repo)
- **Application URL:** Select your domain (e.g., `yourdomain.com` and leave the URI path blank `/` so it serves at the root domain)
- **Application startup file:** `server.js`
- **Passenger log file (optional):** `/home/<cpanel-username>/logs/paradoxpackers.log`

Click **Create**.

> **Note:** Make sure `public_html` does not contain an old `index.html` or conflicting `.htaccess` rules that override Passenger routing for your domain.

---

## 5. Dependency Installation Commands

In cPanel **Setup Node.js App**:
1. Click **Stop App** (recommended before installing/building on shared hosting to save RAM).
2. Click **Run NPM Install** inside the Setup Node.js App UI (this reads root `package.json` and installs all frontend + integrated API dependencies—no `npm --prefix server` needed).

Or via cPanel **Terminal** / SSH using the virtual environment activation command shown at the top of Setup Node.js App:
```bash
source /home/<cpanel-username>/nodevenv/paradoxpackers/20/bin/activate
cd /home/<cpanel-username>/paradoxpackers
npm install --omit=dev
```
*(If your build requires `devDependencies` like `tailwindcss`, `postcss`, and `autoprefixer`—which Next.js CSS build needs—run full `npm install` instead of `--omit=dev`!)*
```bash
npm install
```

---

## 6. Production Build Commands

Run the Next.js production build inside the activated Node.js environment:

```bash
source /home/<cpanel-username>/nodevenv/paradoxpackers/20/bin/activate
cd /home/<cpanel-username>/paradoxpackers
npm run build
```

> **Note on shared hosting memory:** If cPanel's shared RAM limit causes `next build` to hit memory pressure, you can run `NODE_OPTIONS="--max-old-space-size=1536" npm run build` (or build `.next` locally on the same OS/arch—usually building directly in cPanel Terminal is best).

---

## 7. Exact Startup File

- **Startup file:** `server.js` (in the Application Root `/home/<cpanel-username>/paradoxpackers/server.js`)
- `package.json` also specifies `"main": "server.js"` and `"start": "node server.js"`.
- `server.js` automatically detects `NODE_ENV !== 'development'` (production mode), loads `.env` if present without overriding cPanel's injected variables, and listens on `process.env.PORT`.

---

## 8. Application Restart Instructions

After completing `npm install` and `npm run build`, and saving all **Environment Variables** in Setup Node.js App:

1. Return to cPanel → **Setup Node.js App**.
2. Click **Start App** (or **Restart** if already running).
3. Verify the live site and API:
   - Visit `https://yourdomain.com`
   - Visit `https://yourdomain.com/api/health` — confirm JSON returns `"status":"ok"` and `"database":"connected"`.

*(Via SSH/Terminal, you can also trigger a Passenger restart by running `mkdir -p tmp && touch tmp/restart.txt` inside the application root.)*

---

## 9. MongoDB Atlas Configuration

Shared cPanel hosting normally does not run local MongoDB, so use **MongoDB Atlas** (Free M0 tier works well):

1. Create a cluster in [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Under **Database Access**, create a database user with **Read and write to any database** (avoid special characters like `@` or `:` in the password, or URL-encode them).
3. Under **Network Access**:
   - Add your cPanel server's outbound IP address, **or** allow `0.0.0.0/0` if HostMarket uses dynamic outbound IPs (protected by your strong database username/password).
4. Click **Connect** → **Drivers** → copy the Node.js SRV connection string:
   ```text
   mongodb+srv://<username>:<password>@<cluster-url>/paradox_packers?retryWrites=true&w=majority
   ```
5. Paste this value into `MONGODB_URI` in cPanel **Environment Variables** and restart the app.

---

## 10. SSL and Domain Configuration

1. Point your domain's DNS (`A` record / nameservers) to your HostMarket cPanel server.
2. In cPanel → **SSL/TLS Status**, select your domain (and `www` subdomain) and click **Run AutoSSL** to install a free Let's Encrypt / Sectigo SSL certificate.
3. In cPanel → **Domains**, ensure **Force HTTPS Redirect** is enabled.
4. Update `siteUrl` in `src/config/business.js` from `https://paradoxpackers.example.com` to `https://yourdomain.com` so canonical URLs, JSON-LD, `sitemap.xml`, and `robots.txt` match your live domain.

---

## 11. Future GitHub Update Workflow

Whenever you push new changes to GitHub:

1. Open cPanel → **Git™ Version Control** → **Manage** → **Pull or Deploy** → click **Update from Remote** (or run `git pull origin main` in cPanel Terminal inside `/home/<cpanel-username>/paradoxpackers`).
2. Open cPanel Terminal, activate the Node environment, and run:
   ```bash
   source /home/<cpanel-username>/nodevenv/paradoxpackers/20/bin/activate
   cd /home/<cpanel-username>/paradoxpackers
   npm install
   npm run build
   ```
3. In cPanel → **Setup Node.js App**, click **Restart**.
4. Verify `https://yourdomain.com/api/health` returns `"status":"ok"` and `"database":"connected"`.
