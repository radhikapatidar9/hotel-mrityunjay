# Hotel Mahamrityunjay — Database Models & Schema Documentation

The data layer is built with **MongoDB** and modeled using **Mongoose**. All collections enforce strict schema validation, unique indexes, and referential integrity.

---

## 1. Entity-Relationship Overview

```mermaid
erDiagram
    RoomType ||--o{ RoomInventory : "tracks daily capacity"
    RoomType ||--o{ Booking : "booked under"
    Customer ||--o{ Booking : "makes"
    Booking ||--|| Payment : "settled via"
    Booking ||--o{ EmailLog : "triggers"
    User ||--o{ AuditLog : "performs"
    User ||--o{ Booking : "creates manual walk-in"
```

---

## 2. Collections & Schema Definitions

### 2.1 `RoomType`
Defines room categories, default tariffs, capacity limits, amenities, and imagery.

- **Collection Name**: `roomtypes`
- **Fields**:
  - `code` (String, required, uppercase, unique): e.g. `"DELUXE"`.
  - `name` (String, required): English display name (`"Deluxe Room"`).
  - `name_hi` (String): Hindi display name (`"डीलक्स रूम"`).
  - `totalRooms` (Number, required, default: 22): Total physical room inventory (22 Deluxe rooms).
  - `basePriceRupees` (Number, required, default: 3500): Base tariff per night in INR.
  - `extraBedPriceRupees` (Number, default: 1000): Additional charge per extra bed per night in INR.
  - `baseAdults` (Number, default: 2): Included adult occupancy.
  - `maxAdults` (Number, default: 3): Maximum allowable adult occupancy with extra bed.
  - `maxChildren` (Number, default: 1): Maximum allowable children.
  - `sizeSqFt` (Number, default: 220): Room dimensions in square feet.
  - `bedType` (String): Bed configuration description.
  - `amenities` ([String]): List of featured amenities (AC, Wi-Fi, Geyser, Room Service, etc.).
  - `images` ([String]): Asset paths for room photographs.
  - `description` (String): English overview.
  - `description_hi` (String): Hindi overview.
  - `isActive` (Boolean, default: true): Active catalog status.
- **Indexes**:
  - `{ code: 1 }` (Unique)

---

### 2.2 `RoomInventory`
Tracks date-wise capacity and atomic room allocations across every calendar day.

- **Collection Name**: `roominventories`
- **Fields**:
  - `roomType` (ObjectId, ref: `RoomType`, required): Parent room category reference.
  - `date` (String, required, format: `YYYY-MM-DD`): Target calendar date.
  - `totalRooms` (Number, required, default: 22): Maximum rooms available.
  - `bookedCount` (Number, required, default: 0): Confirmed booked rooms.
  - `heldCount` (Number, required, default: 0): Rooms temporarily reserved under a 15-minute checkout hold.
  - `isBlocked` (Boolean, default: false): Administrative block flag (unavailable for booking).
  - `customRatePaise` (Number, default: null): Optional date-wise rate override in integer paise.
- **Indexes**:
  - `{ roomType: 1, date: 1 }` (Compound Unique Index to guarantee one record per room category per calendar day).
  - `{ date: 1 }` (Lookup index for fast cross-category availability queries).

---

### 2.3 `Booking`
Stores guest reservation records, stay parameters, deterministic price breakdowns, and payment status.

- **Collection Name**: `bookings`
- **Fields**:
  - `bookingReference` (String, required, unique, uppercase): Standardized ID (e.g. `HMU-2603-4921`).
  - `customer` (ObjectId, ref: `Customer`, optional): Associated customer profile.
  - `roomType` (ObjectId, ref: `RoomType`, required): Booked room category.
  - `roomTypeCode` (String, uppercase): Quick lookup code (`"DELUXE"`).
  - `roomQuantity` (Number, default: 1): Number of rooms booked.
  - `checkInDate` (String, required, format: `YYYY-MM-DD`): Arrival date.
  - `checkOutDate` (String, required, format: `YYYY-MM-DD`): Departure date.
  - `checkInTime` (String, default: `"12:00 PM"`): Standard check-in time.
  - `checkOutTime` (String, default: `"10:00 PM"`): Standard check-out time (flagged for owner confirmation).
  - `nights` (Number, required): Stay duration.
  - `adults` (Number, required, default: 2): Number of adult guests.
  - `children` (Number, default: 0): Number of children.
  - `extraBeds` (Number, default: 0): Extra beds requested.
  - `guestName` (String, required): Primary guest name.
  - `guestEmail` (String, required, lowercase): Primary guest email.
  - `guestPhone` (String, required): Primary guest mobile number.
  - `guestCity` (String): Home city.
  - `expectedArrivalTime` (String): Estimated arrival time.
  - `specialRequests` (String): Guest requests.
  - `gstNumber` (String): Optional GSTIN for corporate billing.
  - `status` (String, enum: `["hold", "confirmed", "checked_in", "checked_out", "cancelled"]`, default: `"hold"`).
  - `holdExpiresAt` (Date): Timestamp when the 15-minute hold expires.
  - `pricing` (Object):
    - `baseAmountPaise` (Number): Base tariff for all nights in paise.
    - `extraBedAmountPaise` (Number): Extra bed charges in paise.
    - `discountPaise` (Number): Applied coupon discount in paise.
    - `couponCode` (String): Applied promotional code.
    - `gstRate` (Number, default: 0.05): Applicable GST percentage.
    - `gstPaise` (Number): GST total in paise.
    - `totalAmountPaise` (Number): Grand total payable in paise.
    - `nightlyBreakdown` ([Object]): Day-by-day rate breakdown.
  - `source` (String, enum: `["Website", "Walk-in", "Phone", "OTA"]`, default: `"Website"`).
- **Indexes**:
  - `{ bookingReference: 1 }` (Unique)
  - `{ guestEmail: 1 }`
  - `{ guestPhone: 1 }`
  - `{ status: 1, holdExpiresAt: 1 }` (Enables high-performance sweeping of expired holds)
  - `{ checkInDate: 1, checkOutDate: 1 }`

---

### 2.4 `Payment`
Maintains payment transaction logs, Razorpay order bindings, cryptographic signatures, and webhook audit trails.

- **Collection Name**: `payments`
- **Fields**:
  - `booking` (ObjectId, ref: `Booking`, required): Associated booking.
  - `bookingReference` (String, required): Human-readable reference.
  - `razorpayOrderId` (String, required, unique): Razorpay Order ID (`order_...`).
  - `razorpayPaymentId` (String): Razorpay Payment ID (`pay_...`).
  - `razorpaySignature` (String): HMAC-SHA256 signature verified by server.
  - `amountPaise` (Number, required): Transacted amount in paise.
  - `currency` (String, default: `"INR"`).
  - `status` (String, enum: `["created", "authorized", "captured", "failed", "refunded"]`, default: `"created"`).
  - `method` (String): Payment method (`upi`, `card`, `netbanking`, `wallet`).
  - `vpa` (String): UPI ID if paid via UPI.
  - `webhookEvents` ([Object]): Array of asynchronous webhook payloads received.
- **Indexes**:
  - `{ razorpayOrderId: 1 }` (Unique)
  - `{ booking: 1 }`
  - `{ razorpayPaymentId: 1 }`

---

### 2.5 `Customer`
Maintains normalized profiles for guests who have stayed or made inquiries.

- **Collection Name**: `customers`
- **Fields**:
  - `name` (String, required).
  - `phone` (String, required).
  - `email` (String, required, lowercase, unique).
  - `city` (String).
  - `gstNumber` (String).
  - `totalBookings` (Number, default: 0).
  - `lastBookingDate` (Date).
- **Indexes**:
  - `{ email: 1 }` (Unique)
  - `{ phone: 1 }`

---

### 2.6 `Coupon`
Promotional discount codes for direct website bookings.

- **Collection Name**: `coupons`
- **Fields**:
  - `code` (String, required, uppercase, unique): e.g. `"DARSHAN10"`.
  - `title` (String, required): Public title (`"Mahakal Darshan Offer"`).
  - `discountPercent` (Number, required, min: 1, max: 60): Percentage discount.
  - `maxUses` (Number, default: null): Maximum redemption ceiling.
  - `usesCount` (Number, default: 0): Current redemption counter.
  - `validFrom` (Date): Effective start date.
  - `validUntil` (Date): Expiry date.
  - `isActive` (Boolean, default: true).
- **Indexes**:
  - `{ code: 1 }` (Unique)

---

### 2.7 `User`
Authorized administrative staff members with role-based clearance.

- **Collection Name**: `users`
- **Fields**:
  - `email` (String, required, unique, lowercase).
  - `passwordHash` (String, required): Bcrypt hashed password (10 salt rounds).
  - `fullName` (String, required).
  - `phone` (String).
  - `role` (String, enum: `["owner", "manager", "reception", "housekeeping"]`, default: `"reception"`).
  - `isActive` (Boolean, default: true).
  - `lastLogin` (Date).
- **Indexes**:
  - `{ email: 1 }` (Unique)

---

### 2.8 `EmailLog`
Transactional email outbox logs for auditing and retry capabilities.

- **Collection Name**: `emaillogs`
- **Fields**:
  - `booking` (ObjectId, ref: `Booking`, optional).
  - `recipient` (String, required).
  - `subject` (String, required).
  - `template` (String, required): e.g. `"booking_confirmation"`.
  - `status` (String, enum: `["sent", "failed", "queued"]`, default: `"queued"`).
  - `provider` (String, default: `"resend"`).
  - `providerMessageId` (String).
  - `errorMessage` (String).
  - `attempts` (Number, default: 1).
  - `sentAt` (Date).
- **Indexes**:
  - `{ recipient: 1 }`
  - `{ status: 1 }`

---

### 2.9 `Enquiry`
Customer inquiries and pilgrimage assistance contact requests.

- **Collection Name**: `enquiries`
- **Fields**:
  - `name` (String, required).
  - `phone` (String, required).
  - `email` (String, required).
  - `subject` (String).
  - `message` (String, required).
  - `status` (String, enum: `["new", "read", "responded", "archived"]`, default: `"new"`).
- **Indexes**:
  - `{ createdAt: -1 }`
