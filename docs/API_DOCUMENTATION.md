# Hotel Mahamrityunjay — REST API Documentation

This document describes the complete REST API for Hotel Mahamrityunjay. The backend is implemented using Node.js and Express.js with MongoDB (Mongoose), running on port `5000` (or `PORT` environment variable).

---

## 1. Architecture & Protocol Conventions

- **Base URL**: `http://localhost:5000` (or configured reverse proxy)
- **Content-Type**: `application/json` for all request and response bodies
- **Monetary Units**: All server-side monetary values are processed and stored strictly in **integer paise** (`1 INR = 100 paise`) to prevent floating-point rounding errors. Convenience rupee values are formatted for public consumption.
- **Authentication**:
  - Administrative routes require an active session validated via HTTP-only cookie (`hm_admin_session`) or `Authorization: Bearer <JWT>` header.
  - Role-Based Access Control (RBAC) enforces granular permissions across `owner`, `manager`, `reception`, and `housekeeping` roles.
- **Rate Limiting**:
  - Public booking order creation: 10 requests per 15 minutes per IP.
  - Public pricing and availability: 120 requests per 15 minutes per IP.
  - Admin login: 10 failed attempts per 15 minutes per IP.

---

## 2. Public Endpoints (Guest Facing)

### 2.1 Check Room Availability
Retrieves real-time availability for hotel room categories across selected check-in and check-out dates.

- **Method**: `GET`
- **Route**: `/api/availability`
- **Query Parameters**:
  - `ci` (string, required): Check-in date in `YYYY-MM-DD` format.
  - `co` (string, required): Check-out date in `YYYY-MM-DD` format.
  - `room` (string, optional): Specific room category code (e.g. `deluxe`).
- **Response `200 OK`**:
```json
{
  "success": true,
  "checkIn": "2026-03-01",
  "checkOut": "2026-03-03",
  "nights": 2,
  "availability": {
    "deluxe": {
      "code": "DELUXE",
      "name": "Deluxe Room",
      "totalInventory": 22,
      "available": 20,
      "isAvailable": true
    }
  }
}
```

---

### 2.2 Calculate Dynamic Price
Calculates deterministic server-side stay quote including base tariff, weekend surcharges (+10%), extra bed charges, coupon discounts, and 5% GST.

- **Method**: `POST`
- **Route**: `/api/pricing`
- **Request Body**:
```json
{
  "roomId": "deluxe",
  "checkIn": "2026-03-01",
  "checkOut": "2026-03-03",
  "adults": 2,
  "children": 0,
  "couponCode": "DARSHAN10"
}
```
- **Response `200 OK`**:
```json
{
  "success": true,
  "room": {
    "code": "DELUXE",
    "name": "Deluxe Room",
    "basePriceRupees": 3500,
    "extraBedPriceRupees": 1000
  },
  "nights": 2,
  "adults": 2,
  "children": 0,
  "extraBeds": 0,
  "baseAmountPaise": 700000,
  "baseAmountRupees": 7000,
  "extraBedAmountPaise": 0,
  "extraBedAmountRupees": 0,
  "discountPercent": 10,
  "discountPaise": 70000,
  "discountRupees": 700,
  "couponCode": "DARSHAN10",
  "taxableAmountPaise": 630000,
  "taxableAmountRupees": 6300,
  "gstRate": 0.05,
  "gstPaise": 31500,
  "gstRupees": 315,
  "totalAmountPaise": 661500,
  "totalAmountRupees": 6615,
  "nightlyBreakdown": [
    { "date": "2026-03-01", "ratePaise": 350000 },
    { "date": "2026-03-02", "ratePaise": 350000 }
  ]
}
```

---

### 2.3 Create Booking Order & Atomic Inventory Hold
Initiates a reservation by atomically acquiring an inventory hold for 15 minutes, persisting guest details, and creating a Razorpay order.

- **Method**: `POST`
- **Route**: `/api/bookings/create-order`
- **Request Body**:
```json
{
  "roomId": "deluxe",
  "checkIn": "2026-03-01",
  "checkOut": "2026-03-03",
  "adults": 2,
  "children": 0,
  "roomQuantity": 1,
  "guest": {
    "name": "Aarav Sharma",
    "phone": "9876543210",
    "email": "aarav.sharma@example.com",
    "city": "Indore",
    "eta": "12 PM – 4 PM",
    "gst": "23AAAAA0000A1Z5",
    "req": "Ground floor preferred"
  },
  "couponCode": "DARSHAN10"
}
```
- **Response `200 OK`**:
```json
{
  "success": true,
  "bookingReference": "HMU-2603-4921",
  "bookingId": "65b8c9d0e1f2a3b4c5d6e7f8",
  "orderId": "order_OqK9abc1234567",
  "amountPaise": 661500,
  "currency": "INR",
  "keyId": "rzp_test_placeholder",
  "isMock": false,
  "holdExpiresAt": "2026-03-01T12:15:00.000Z"
}
```
- **Error Responses**:
  - `400 Bad Request`: Validation failure or insufficient inventory.
  - `429 Too Many Requests`: Rate limit exceeded.

---

### 2.4 Verify Razorpay Payment Signature & Confirm Booking
Verifies the cryptographic HMAC-SHA256 signature returned by Razorpay Standard Checkout, confirms inventory, captures payment, and asynchronously dispatches a confirmation email.

- **Method**: `POST`
- **Route**: `/api/bookings/verify`
- **Request Body**:
```json
{
  "bookingReference": "HMU-2603-4921",
  "orderId": "order_OqK9abc1234567",
  "paymentId": "pay_PqL8def9876543",
  "signature": "d2f4a6b8c0e2f4a6b8c0e2f4a6b8c0e2f4a6b8c0e2f4a6b8c0e2f4a6b8c0e2f4",
  "paymentMethod": "upi"
}
```
- **Response `200 OK`**:
```json
{
  "success": true,
  "message": "Payment verified and booking confirmed successfully.",
  "bookingReference": "HMU-2603-4921",
  "bookingId": "65b8c9d0e1f2a3b4c5d6e7f8",
  "guestName": "Aarav Sharma",
  "nights": 2,
  "checkIn": "2026-03-01",
  "checkOut": "2026-03-03",
  "totalAmountPaise": 661500
}
```
- **Error Responses**:
  - `400 Bad Request`: Cryptographic signature mismatch. Inventory hold released automatically.
  - `410 Gone`: Payment verification attempted after the 15-minute hold expired.

---

### 2.5 Retrieve Booking Voucher
Fetches verified booking details for display or printing.

- **Method**: `GET`
- **Route**: `/api/bookings/:reference`
- **Response `200 OK`**:
```json
{
  "success": true,
  "booking": {
    "bookingReference": "HMU-2603-4921",
    "guestName": "Aarav Sharma",
    "guestEmail": "aarav.sharma@example.com",
    "guestPhone": "9876543210",
    "roomName": "Deluxe Room",
    "checkInDate": "2026-03-01",
    "checkOutDate": "2026-03-03",
    "nights": 2,
    "status": "confirmed"
  }
}
```

---

### 2.6 Guest Contact / Enquiry Form
Submits guest inquiries or darshan assistance requests.

- **Method**: `POST`
- **Route**: `/api/enquiries`
- **Request Body**:
```json
{
  "name": "Priya Verma",
  "phone": "9826012345",
  "email": "priya@example.com",
  "subject": "Bhasma Aarti Darshan Guidance",
  "message": "Can the hotel assist with morning Bhasma Aarti timing and local taxi arrangement?"
}
```
- **Response `200 OK`**:
```json
{
  "success": true,
  "message": "Thank you for reaching out. Front desk will contact you shortly."
}
```

---

### 2.7 Razorpay Webhook Listener
Asynchronous webhook receiver with timing-safe HMAC-SHA256 signature verification and out-of-order event protection.

- **Method**: `POST`
- **Route**: `/api/bookings/webhook`
- **Headers**:
  - `x-razorpay-signature`: HMAC-SHA256 signature generated with `RAZORPAY_WEBHOOK_SECRET`
- **Events Handled**:
  - `payment.captured`: Confirms booking and updates payment status.
  - `payment.failed`: Releases inventory hold (strictly ignored if booking was already confirmed).

---

## 3. Staff & Admin Endpoints

### 3.1 Staff Login
Authenticates hotel staff and issues an HTTP-only session cookie.

- **Method**: `POST`
- **Route**: `/api/admin/auth/login`
- **Request Body**:
```json
{
  "email": "owner@hotel",
  "password": "admin123"
}
```
- **Response `200 OK`**: Sets `hm_admin_session` cookie.
```json
{
  "success": true,
  "user": {
    "id": "65b8c9d0e1f2a3b4c5d6e7f8",
    "email": "owner@hotel",
    "fullName": "Hotel Owner",
    "role": "owner"
  }
}
```

---

### 3.2 Staff Session Verification & Logout
- **Verify Session**: `GET /api/admin/auth/me`
- **Logout**: `POST /api/admin/auth/logout` (clears cookie)

---

### 3.3 Admin Dashboard KPI Stats
- **Method**: `GET`
- **Route**: `/api/admin/stats`
- **Response `200 OK`**:
```json
{
  "success": true,
  "stats": {
    "totalBookings": 48,
    "confirmedBookings": 42,
    "activeHolds": 2,
    "totalRevenuePaise": 32550000,
    "inHouseGuests": 8,
    "enquiriesPending": 3
  }
}
```

---

### 3.4 Manage Bookings
- **List Bookings**: `GET /api/admin/bookings?status=confirmed&search=Sharma`
- **Update Status / Walk-in Creation**: `POST /api/admin/bookings`
  - Update Status payload: `{ "action": "update_status", "bookingId": "HMU-2603-4921", "status": "checked_in" }`
  - Walk-in payload: `{ "action": "create_manual", "newBooking": { "name": "...", "phone": "...", "roomId": "deluxe", "checkIn": "...", "checkOut": "..." } }`

---

### 3.5 14-Day Inventory Calendar Management
- **Get Inventory Matrix**: `GET /api/admin/inventory`
- **Block / Unblock Specific Date**: `POST /api/admin/inventory`
  - Request Body:
```json
{
  "roomCode": "DELUXE",
  "date": "2026-03-10",
  "isBlocked": true
}
```

---

### 3.6 Room Tariffs & Pricing Management
- **Get Pricing Rules**: `GET /api/admin/pricing`
- **Update Base Rates & Surcharges**: `POST /api/admin/pricing`
  - Request Body:
```json
{
  "action": "update_base_rates",
  "rates": {
    "deluxe": 3500,
    "weekendUplift": 10,
    "extraBed": 1000
  }
}
```

---

### 3.7 Promotional Coupons
- **List Coupons**: `GET /api/admin/coupons`
- **Create Coupon**: `POST /api/admin/coupons` (`{ "code": "DARSHAN10", "title": "Mahakal Darshan", "discountPercent": 10 }`)
- **Toggle Active State**: `PATCH /api/admin/coupons/:id` (`{ "isActive": false }`)
- **Delete Coupon**: `DELETE /api/admin/coupons/:id`

---

### 3.8 Staff Management & Role Assignment
- **List Staff Accounts**: `GET /api/admin/staff`
- **Add Staff Member**: `POST /api/admin/staff` (`{ "fullName": "Front Desk Receptionist", "email": "reception@hotel", "role": "reception" }`)

---

### 3.9 Email Logs Outbox
- **View Email Dispatch History**: `GET /api/admin/email-logs`
- **Retry Failed Email**: `POST /api/admin/email-logs` (`{ "logId": "65b8c9d0e1f2a3b4c5d6e7f8" }`)

---

### 3.10 Hotel Operational Settings
- **Get Settings**: `GET /api/admin/settings`
- **Update Settings**: `PATCH /api/admin/settings`
  - Body: `{ "basePriceRupees": 3500, "extraBedPriceRupees": 1000, "weekendSurchargePercent": 10, "gstRatePercent": 5, "checkInTime": "12:00 PM", "checkOutTime": "10:00 PM", "totalRooms": 22 }`

---

### 3.11 Security Audit Logs
- **Get Audit Logs**: `GET /api/admin/audit-logs`
  - Returns paginated or recent chronological entries of administrative price changes, inventory blocks, and authentication events.

---

## 4. Customer Guest Portal Endpoints

### 4.1 Guest Authentication
- **Register**: `POST /api/auth/register`
  - Body: `{ "name": "Brajesh Sharma", "email": "guest@example.com", "phone": "9876543210", "password": "Password123!" }`
- **Login**: `POST /api/auth/login`
  - Body: `{ "email": "guest@example.com", "password": "Password123!" }`
  - Sets HTTP-only `hm_customer_session` cookie.
- **Logout**: `POST /api/auth/logout`
- **Current Profile**: `GET /api/auth/me`
- **Update Profile**: `PATCH /api/auth/me`

### 4.2 Guest Bookings
- **My Bookings**: `GET /api/bookings/my-bookings` (requires customer auth)
  - Lists all past and upcoming reservations associated with the authenticated customer.
- **Cancel Booking**: `POST /api/bookings/:reference/cancel`
  - Body: `{ "reason": "Change of travel plans" }`
  - Releases confirmed room inventory atomically and logs cancellation details.
- **Track Booking (Public Lookup)**: `GET /api/bookings/:reference?email=...&phone=...`
  - Privacy-protected booking status lookup by reference with matching email or phone verification.

