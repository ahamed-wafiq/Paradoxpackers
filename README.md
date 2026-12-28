# Paradox Packers and Movers — Single Node.js Next.js Application

Complete full-stack website and online quote/booking platform for **Paradox Packers and Movers**, built as a **single Next.js 15 App Router Node.js application** with integrated API route handlers and MongoDB persistence—ready for cPanel shared hosting (Setup Node.js App) or any Node.js server.

---

## Tech Stack

- **Framework & UI:** Next.js 15 (App Router), React 18, JavaScript, Tailwind CSS, Framer Motion, Lucide React
- **Forms & Validation:** React Hook Form, Zod, React Hot Toast, EmailJS (optional fallback)
- **Backend & Database (Integrated in Next.js):** Next.js App Router API Route Handlers (`src/app/api/*`), MongoDB + Mongoose (`src/lib/db.js`, `src/lib/models/*`), Nodemailer (`src/lib/mailer.js`), custom rate limiting, input sanitization, and security headers (`src/lib/security.js`, `next.config.mjs`)

---

## Project Structure

```text
client1/
├── public/
│   └── favicon.svg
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
│   │   │   ├── Booking.js
│   │   │   └── Contact.js
│   │   ├── db.js                    # Cached MongoDB/Mongoose connector
│   │   ├── mailer.js                # Nodemailer SMTP helper
│   │   └── security.js              # Sanitization, rate limit, payload cap
│   └── services/
│       └── api.js                   # Same-origin /api/* fetch wrapper
├── .env.example
├── DEPLOYMENT_CPANEL.md             # cPanel Setup Node.js App guide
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
- MongoDB (local MongoDB Community Server or MongoDB Atlas URI)

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env` (or `.env.local`):

```env
NODE_ENV=development
PORT=3001
MONGODB_URI=mongodb://127.0.0.1:27017/paradox_packers

# Optional SMTP email notifications
OWNER_EMAIL=owner@yourdomain.com
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-smtp-user@gmail.com
SMTP_PASS=your-app-password
EMAIL_FROM="Paradox Packers and Movers <your-smtp-user@gmail.com>"
```

### 4. Run Locally

Development mode:
```bash
npm run dev
```

Production build & single-process server:
```bash
npm run build
npm start
```

(`server.js` automatically reads `process.env.PORT`, defaulting to `3000` if `PORT` is unset.)

---

## API Endpoints

- `GET /api/health` — Returns service health, MongoDB connection status, and email configuration status.
- `POST /api/bookings` — Validates and saves a booking quote request to MongoDB, generates a unique `PPM-YYYYMMDD-XXXXXX` booking reference, and triggers SMTP notifications when configured.
- `POST /api/contact` — Validates and saves a Contact Us enquiry to MongoDB and notifies the business owner when SMTP is configured.

---

## cPanel Shared Hosting Deployment

See **[DEPLOYMENT_CPANEL.md](./DEPLOYMENT_CPANEL.md)** for full step-by-step instructions for deploying this single Node.js application on HostMarket cPanel using **Setup Node.js App**.
