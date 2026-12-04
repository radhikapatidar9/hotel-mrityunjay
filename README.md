# Hotel Mahamrityunjay — Web Application (MERN Stack)

Modern, production-grade, full-featured web application for **Hotel Mahamrityunjay** (Vasant Vihar, Ujjain, Madhya Pradesh), featuring 22 Deluxe rooms, dynamic weekend pricing, atomic 15-minute hold concurrency, Razorpay Standard Checkout, dual authentication (Staff Admin & Customer Guest Portal), bilingual English/Hindi localization, and an administrative management dashboard.

Migrated cleanly from Next.js + Supabase to a conventional, robust **MERN stack**:
- **Frontend**: React.js 19 + Vite + React Router DOM v7 (`client/`)
- **Backend**: Node.js + Express.js REST API (`server/`)
- **Database**: MongoDB + Mongoose ODM (Replica Set / MongoDB Atlas recommended for full multi-document ACID transactions; standalone MongoDB uses atomic conditional `$inc` + `$expr` locks)
- **Payments & Emails**: Razorpay Standard Checkout + Webhooks, Resend Transactional Emails
- **Language**: Strictly Pure JavaScript (ESM, no TypeScript)
- **Styling**: Plain CSS (existing design preserved)

---

## 1. Quick Start

### 1.1 Backend Setup (`server/`)
```bash
cd server
cp .env.example .env
npm install
npm run seed:admin   # Seeds initial owner administrator account
npm run dev
```
The server starts on `http://localhost:5000`. On first run with MongoDB connected, it automatically seeds:
- 22 Deluxe room inventory
- Default promotional coupons (`DARSHAN10`, `DIRECT5`)
- Initial hotel settings (Pricing, GST%, Weekend surcharge, Check-in/out times)

### 1.2 Frontend Setup (`client/`)
In a separate terminal:
```bash
cd client
cp .env.example .env  # sets VITE_API_BASE_URL=http://localhost:5000
npm install
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 2. Administrator & Customer Authentication

### 2.1 Staff Administrator Access
- **Admin Login URL**: [http://localhost:5173/admin/login](http://localhost:5173/admin/login)
- **Default Seed Email**: Configured via `INITIAL_ADMIN_EMAIL` in `server/.env` (default: `owner@hotelmahamrityunjay.com`)
- **Default Seed Password**: Configured via `INITIAL_ADMIN_PASSWORD` in `server/.env` (default: `HotelOwner2026!Secure`)
- **Seed Command**: `npm run seed:admin` (bcrypt with 12 salt rounds)
- **Role Capabilities**: Superuser (`owner`) with full access to Overview Dashboard, Bookings, 14-Day Inventory Matrix, Pricing Engine, Coupons, Staff Management, Audit Logs, and Hotel Operational Settings.

### 2.2 Customer Guest Portal
- **Guest Sign In**: [http://localhost:5173/login](http://localhost:5173/login)
- **Guest Registration**: [http://localhost:5173/register](http://localhost:5173/register)
- **Guest My Bookings**: [http://localhost:5173/my-bookings](http://localhost:5173/my-bookings) (View stay history, cancel eligible reservations, update contact details)
- **Track Reservation**: [http://localhost:5173/track-booking](http://localhost:5173/track-booking) (Privacy-protected lookup by booking reference + phone/email verification)

---

## 3. Key Business Rules & Confirmed Specifications

1. **Room Inventory**: 22 Deluxe Rooms total (`₹3,500 + 5% GST` base tariff).
2. **Extra Bed Tariff**: `₹1,000 / night` for a 3rd adult (Deluxe room fits 2 adults + 1 extra bed).
3. **Weekend Surcharge**: `+10%` automatically applied on Friday and Saturday nights (`₹3,850 / night`).
4. **GST**: 5% standard rate for room tariffs ≤ ₹7,500 (CGST 2.5% + SGST 2.5%).
5. **Check-in / Check-out**: Check-in at 12:00 PM; check-out at 10:00 PM (flagged for hotel owner confirmation).
6. **Concurrency**: Atomic 15-minute hold with automatic rollback and 2-minute expired hold sweeper to prevent overbooking beyond 22 rooms.
7. **Razorpay Payments**: Test mode standard checkout with timing-safe HMAC-SHA256 signature verification and idempotent out-of-order webhook reconciliation.
8. **Email Notifications**: Nodemailer SMTP primary transport with automatic Resend API fallback and simulated console fallback for local offline testing.

---

## 4. Complete Project Structure

```
hotel-mahamrityunjay-app/
├── client/                     # Frontend SPA (React + Vite + Plain CSS)
│   ├── public/
│   │   └── images/             # Actual hotel photographs (exterior, deluxe room, bath, reception, mandir)
│   ├── src/
│   │   ├── components/         # Header, Footer, HeroSection, RoomShowcase, BookingSearch, etc.
│   │   ├── context/            # AuthContext (Dual Admin + Customer), LanguageContext (EN/HI)
│   │   ├── hooks/              # useScrollReveal (IntersectionObserver)
│   │   ├── layouts/            # PublicLayout, AdminLayout
│   │   ├── pages/
│   │   │   ├── HomePage.jsx             # 11 complete sections (Hero, Gallery, Why Choose Us, Location, etc.)
│   │   │   ├── RoomsPage.jsx            # 22 Deluxe room inventory & tariff guidelines
│   │   │   ├── RoomDetailPage.jsx       # Deluxe room gallery, amenities & specs
│   │   │   ├── BookingPage.jsx          # Multi-step booking engine with Razorpay checkout
│   │   │   ├── BookingSuccessPage.jsx   # Confirmation voucher with print receipt
│   │   │   ├── BookingFailurePage.jsx   # Payment failure & retry guidance
│   │   │   ├── TrackBookingPage.jsx     # Privacy-protected reservation tracker
│   │   │   ├── CustomerLoginPage.jsx    # Guest sign in
│   │   │   ├── CustomerRegisterPage.jsx # Guest registration
│   │   │   ├── MyBookingsPage.jsx       # Guest stay history & profile management
│   │   │   ├── AboutPage.jsx            # Hotel story, owner info, temple distances
│   │   │   ├── ContactPage.jsx          # Click-to-call, WhatsApp direct, Google Map
│   │   │   ├── PolicyPage.jsx           # Privacy, Terms, Cancellation policies
│   │   │   ├── NotFoundPage.jsx         # Custom 404 page
│   │   │   ├── AdminLoginPage.jsx       # Staff portal login
│   │   │   └── AdminDashboardPage.jsx   # Full admin suite with Settings & Audit Logs
│   │   ├── services/api.js              # Centralized Axios client with credentials
│   │   ├── utils/constants.js           # Verified hotel contact, room specs, temple distances
│   │   └── index.css                    # Luxury hospitality CSS design system
│   ├── index.html                       # SEO meta tags & Razorpay checkout script
│   ├── vite.config.js                   # Proxy configuration for /api to backend
│   └── package.json
│
├── server/                     # Backend REST API (Node.js + Express + MongoDB)
│   ├── src/
│   │   ├── config/             # Constants, DB connection, seed scripts
│   │   ├── controllers/        # Booking, Availability, Pricing, Admin, CustomerAuth, Payments, Webhook
│   │   ├── jobs/               # Expired booking hold sweeper
│   │   ├── middleware/         # Admin Auth, Customer Auth, Role RBAC, Rate limiter, Error handler
│   │   ├── models/             # Booking, Customer, RoomInventory, RoomType, HotelSetting, AuditLog, Payment, EmailLog, User, Coupon
│   │   ├── routes/             # Express route declarations
│   │   ├── services/           # Pricing engine, Inventory atomic hold, Razorpay, Email service (Nodemailer)
│   │   ├── utils/              # Crypto (Bcrypt, JWT, timing-safe HMAC-SHA256)
│   │   └── validators/         # Zod schemas for booking & customer payloads
│   ├── test/                   # Automated Node.js test suite (20 tests, 100% pass)
│   ├── server.js               # Express application entry point
│   └── package.json
│
├── docs/                       # Architectural & Technical Documentation
│   ├── API_DOCUMENTATION.md    # Complete REST API catalog
│   ├── DATABASE_MODELS.md      # Mongoose schemas & ER diagram
│   └── UNRESOLVED_DECISIONS.md # Checklist of owner policy confirmations
│
├── .gitignore                  # Production Git ignore rules
└── README.md
```

---

## 5. Automated Verification & Testing

### 5.1 Backend Test Suite
```bash
cd server
npm test
```
Result: **20/20 tests pass** across 5 test suites (pricing, security, Zod validation, RBAC, and webhooks).

### 5.2 Frontend Production Build
```bash
cd client
npm run build
```
Result: **Build succeeds cleanly** in ~6.6s (`73 kB CSS`, `519 kB JS`).

---

## 6. Hotel Contact Information

- **Property Name**: Hotel Mahamrityunjay
- **Owner**: Brajesh Sharma
- **Address**: Mahesh Vihar, near Mahamrityunjay Dwar, Vasant Vihar, Ujjain, Madhya Pradesh 456010
- **Primary Phone**: +91 88158 48325
- **Alternate Phone**: +91 73435 96141
- **Email**: hotelmahamrityunjay.1234@gmail.com
- **Google Maps Plus Code**: `4QXQ+J3 Ujjain`
