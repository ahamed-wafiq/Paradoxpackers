# Paradox Packers and Movers — Business Website & Booking Platform

Complete full-stack website and online quote/booking system for **Paradox Packers and Movers**, built with **Next.js (App Router)** for server-side SEO rendering and **Express.js + MongoDB** for backend lead & booking persistence, serving **Mira-Bhayander**, **Dahisar**, **Thane**, and nearby areas in the Mumbai Metropolitan Region (MMR).

---

## Tech Stack

- **Frontend (SSR & SEO):** Next.js 15 (App Router), React 18, JavaScript, Tailwind CSS, Framer Motion, React Hook Form, Zod, Lucide React, React Hot Toast, EmailJS (optional client fallback)
- **Backend:** Node.js, Express.js, MongoDB + Mongoose, Zod validation, Helmet, CORS, Express Rate Limit, Nodemailer (optional SMTP integration)

---

## Project Structure

```text
client1/
├── public/
│   └── favicon.svg
├── server/
│   ├── config/
│   │   ├── db.js
│   │   └── mailer.js
│   ├── controllers/
│   │   ├── bookingController.js
│   │   └── contactController.js
│   ├── middleware/
│   │   ├── errorMiddleware.js
│   │   └── sanitizeMiddleware.js
│   ├── models/
│   │   ├── Booking.js
│   │   └── Contact.js
│   ├── routes/
│   │   ├── bookingRoutes.js
│   │   └── contactRoutes.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── src/
│   ├── app/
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
│   │   ├── ProcessSteps/
│   │   ├── ServiceCard/
│   │   ├── Testimonials/
│   │   ├── WhyChooseUs/
│   │   ├── HomeClient.jsx
│   │   ├── ServicesClient.jsx
│   │   └── ToastProvider.jsx
│   ├── config/
│   │   └── business.js
│   ├── data/
│   │   └── services.js
│   └── services/
│       └── api.js
├── .env.example
├── next.config.mjs
├── package.json
└── tailwind.config.js
```

---

## Business Configuration (Single File)

Edit **`src/config/business.js`** to update all business details in one place:

- `contact.phone` — business phone number (automatically wires `tel:` links)
- `contact.email` — business email (automatically wires `mailto:` links)
- `contact.whatsapp` — WhatsApp number with country code, e.g. `9198XXXXXXXX`
- `contact.businessHours` — displayed in header, footer, and contact page when set
- `contact.address` & `contact.googleMapsEmbedUrl` — activates address display and interactive Google Map on Locations and Contact pages when set
- `testimonials` — add verified customer reviews here as they are collected
- `siteUrl` — set your production domain (automatically used in canonical tags, JSON-LD, `sitemap.xml`, and `robots.txt`)

---

## Installation & Local Setup

### 1. Prerequisites

- Node.js 20+ and npm
- MongoDB (local MongoDB Community Server or MongoDB Atlas URI)

### 2. Install Dependencies

```bash
npm install
npm --prefix server install
```

### 3. Configure Environment Variables

- **Backend (`server/.env`):** Copy `server/.env.example` to `server/.env`:
  ```env
  PORT=5000
  NODE_ENV=development
  MONGODB_URI=mongodb://127.0.0.1:27017/paradox_packers
  CORS_ORIGIN=http://localhost:3001,http://127.0.0.1:3001

  # Optional SMTP email notifications
  OWNER_EMAIL=owner@yourdomain.com
  SMTP_HOST=smtp.gmail.com
  SMTP_PORT=587
  SMTP_SECURE=false
  SMTP_USER=your-smtp-user@gmail.com
  SMTP_PASS=your-app-password
  EMAIL_FROM="Paradox Packers and Movers <your-smtp-user@gmail.com>"
  ```
- **Frontend (`.env.local`):** Copy `.env.example` to `.env.local` if you need a custom `NEXT_PUBLIC_API_BASE_URL`, `API_PROXY_TARGET`, EmailJS keys, or `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`. By default, `next.config.mjs` proxies `/api/*` to `http://127.0.0.1:5000/api/*`.

### 4. Run Locally

Start the backend server (Terminal 1):

```bash
npm run server:dev
```

Start the Next.js frontend dev server (Terminal 2):

```bash
npm run dev
```

Visit `http://localhost:3001`.

---

## API Endpoints

- `GET /api/health` — Returns service health, MongoDB connection status, and email configuration status.
- `POST /api/bookings` — Validates and saves a booking quote request to MongoDB, generates a unique `PPM-YYYYMMDD-XXXXXX` booking reference, and triggers SMTP notifications when configured.
- `POST /api/contact` — Validates and saves a Contact Us enquiry to MongoDB and notifies the business owner when SMTP is configured.

---

## Production Build & Deployment

1. Build the Next.js application:
   ```bash
   npm run build
   ```
2. Run Next.js in production mode (`npm run start`) on Vercel, Railway, Render, or a Node.js server.
3. Deploy `server/` with MongoDB Atlas (`MONGODB_URI`) and set `CORS_ORIGIN` to your live domain.
4. Set `NEXT_PUBLIC_API_BASE_URL` (or `API_PROXY_TARGET`) to your deployed Express API URL before building Next.js.
