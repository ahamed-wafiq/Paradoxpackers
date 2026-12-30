# Paradox Packers and Movers — Single Node.js Next.js Application

Complete full-stack website and online quote/booking platform for **Paradox Packers and Movers**, built as a **single Next.js 15 App Router Node.js application** with integrated API route handlers and **MySQL (`mysql2`)** persistence—ready for HostMarket cPanel shared hosting (Setup Node.js App).

---

## Tech Stack

- **Framework & UI:** Next.js 15 (`15.5.31`), React 18, JavaScript, Tailwind CSS `3.4`, Framer Motion, Lucide React
- **Forms & Validation:** React Hook Form, Zod, React Hot Toast, EmailJS (optional fallback)
- **Backend & Database (Integrated in Next.js):** Next.js App Router API Route Handlers (`src/app/api/*`), MySQL via `mysql2` connection pool (`src/lib/db.js`, `src/lib/models/*`), SQL schema (`database/schema.sql`), Nodemailer (`src/lib/mailer.js`), rate limiting, input sanitization, and security headers (`src/lib/security.js`, `next.config.mjs`)

---

## Project Structure

```text
client1/
├── database/
│   └── schema.sql                   # Idempotent MySQL table definitions
├── public/
│   └── favicon.svg
├── scripts/
│   └── init-db.mjs                  # Repeatable MySQL schema initializer (npm run db:init)
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── bookings/route.js    # POST /api/bookings
│   │   │   ├── contact/route.js     # POST /api/contact
│   │   │   └── health/route.js      # GET /api/health
│   │   ├── about/page.js
│   │   ├── contact/page.js
│   │   ├── locations/page.js
│   │   ├── privacy-policy/page.js
│   │   ├── services/page.js
│   │   ├── terms/page.js
│   │   ├── globals.css
│   │   ├── layout.js
│   │   ├── not-found.js
│   │   ├── page.js
│   │   ├── robots.js
│   │   └── sitemap.js
│   ├── assets/
│   ├── components/
│   │   ├── BookingForm/
│   │   ├── ContactForm/
│   │   ├── FloatingActions/
│   │   ├── Footer/
│   │   ├── Hero/
│   │   ├── Navbar/
│   │   ├── ServiceCard/
│   │   ├── Testimonials/
│   │   ├── WhyChooseUs/
│   │   ├── HomeClient.jsx
│   │   ├── ServicesClient.jsx
│   │   └── ToastProvider.jsx
│   ├── config/
│   │   └── business.js              # Centralized business info & links
│   ├── data/
│   │   └── services.js
│   ├── lib/
│   │   ├── models/
│   │   │   ├── Booking.js           # Parameterized MySQL booking queries
│   │   │   └── Contact.js           # Parameterized MySQL contact queries
│   │   ├── db.js                    # Cached mysql2 connection pool
│   │   ├── mailer.js                # Nodemailer SMTP helper
│   │   └── security.js              # Sanitization, rate limit, payload cap, MySQL error mapping
│   └── services/
│       └── api.js                   # Same-origin /api/* fetch wrapper
├── tests/
│   └── api.test.mjs                 # API, validation, and DB error tests (npm test)
├── .env.example
├── DEPLOYMENT_CPANEL.md             # HostMarket cPanel Setup Node.js App + MySQL guide
├── next.config.mjs
├── package.json
├── server.js                        # Single-process cPanel Node.js startup file
└── tailwind.config.js
```

---

## Business Configuration (Single File)

Edit **`src/config/business.js`** to update all business details in one place:

- `contact.phone` — business phone number (automatically wires `tel:` links)
- `contact.email` — business email (automatically wires `mailto:` links)
- `contact.whatsapp` — WhatsApp number with country code (e.g. `918369876686`)
- `contact.googleBusinessProfileUrl` — Google Business Profile / Review link for the "Share Review" button
- `contact.businessHours`, `contact.address`, `contact.googleMapsEmbedUrl` — optional fields shown automatically when populated
- `testimonials` — add verified customer reviews here as they are collected
- `siteUrl` — set your production domain (used in canonical tags, JSON-LD, `sitemap.xml`, and `robots.txt`)

---

## Installation & Local Setup

### 1. Prerequisites

- Node.js 20+ (LTS recommended; tested on Node.js 22)
- MySQL 5.7+ / 8.0+ or MariaDB 10.3+

### 2. Install Dependencies

```bash
npm ci
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env` (or `.env.local`) and fill in your MySQL credentials:

```env
NODE_ENV=development
PORT=3001
MYSQL_HOST=127.0.0.1
MYSQL_PORT=3306
MYSQL_DATABASE=paradox879_paradox_packers
MYSQL_USER=paradox879_paradox_app
MYSQL_PASSWORD=your-mysql-password

# Optional Google Apps Script Email Webhook (server-side only; works without SMTP)
GOOGLE_SCRIPT_URL=https://script.google.com/macros/s/your-deployment-id/exec
GOOGLE_SCRIPT_SECRET=your-google-apps-script-webhook-secret

# Optional SMTP email notifications
OWNER_EMAIL=owner@yourdomain.com
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-smtp-user@gmail.com
SMTP_PASS=your-app-password
EMAIL_FROM="Paradox Packers and Movers <your-smtp-user@gmail.com>"
```

### 4. Initialize MySQL Tables

Run the repeatable schema initialization script:

```bash
npm run db:init
```

### 5. Run Tests, Build & Start

```bash
npm test
npm run build
npm start
```

(`server.js` automatically reads `process.env.PORT`, defaulting to `3000` if `PORT` is unset.)

---

## API Endpoints

- `GET /api/health` — Returns service health, MySQL connection status, and email configuration status.
- `POST /api/bookings` — Validates and saves a booking quote request to MySQL (`bookings`), generates a unique `PPM-YYYYMMDD-XXXXXX` booking reference, and triggers SMTP notifications when configured.
- `POST /api/contact` — Validates and saves a Contact Us enquiry to MySQL (`contacts`) and notifies the business owner when SMTP is configured.

---

## cPanel Shared Hosting Deployment

See **[DEPLOYMENT_CPANEL.md](./DEPLOYMENT_CPANEL.md)** for full step-by-step instructions for deploying this single Node.js application and MySQL database on HostMarket cPanel using **Setup Node.js App**.
