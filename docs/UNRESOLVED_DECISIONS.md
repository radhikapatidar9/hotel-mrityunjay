# Hotel Mahamrityunjay — Owner Confirmation & Decision Matrix

This document lists operational and commercial business rules implemented with safe defaults and configurable database settings that require final verification and confirmation by hotel owner **Brajesh Sharma**.

---

### 1. Check-Out Time Clarification (HIGH PRIORITY)
- **Supplied Requirement**: Check-out time was provided as **10:00 PM**.
- **Industry Standard**: Hotel industry standard checkout is **10:00 AM** or **11:00 AM** to allow 1–2 hours for housekeeping before the 12:00 PM check-in.
- **Implemented Behavior**: Configurable via the `HotelSetting` MongoDB collection and Admin Settings panel. The website displays "10:00 PM (Subject to confirmation)" so turnover rules can be revised at any time without code changes.
- **Owner Action Required**: Confirm whether check-out is indeed 10:00 PM (e.g. for pilgrims departing on late-night trains) or 10:00 AM / 11:00 AM.

---

### 2. Room Inventory Allocation (Online vs. Offline Walk-ins)
- **Supplied Requirement**: 22 Deluxe rooms total.
- **Current System Behavior**: All 22 physical rooms are initialized into online inventory. The admin has an **Inventory Block** panel to block/reserve any number of rooms for walk-in pilgrimage guests or maintenance.
- **Owner Action Required**: Confirm whether all 22 rooms should remain open for direct online reservation, or if a fixed quota (e.g. 18 online, 4 walk-in) is preferred.

---

### 3. Extra Bed Billing Frequency & Taxability
- **Supplied Requirement**: ₹1,000 extra bed charge.
- **Current System Behavior**: The extra bed fee is billed as **₹1,000 per night** for the 3rd adult and is subject to the standard GST rate (configured via `extraBedTaxable` flag in `HotelSetting`).
- **Owner Action Required**: Confirm whether the ₹1,000 is per-night or a one-time flat charge per stay, and whether GST should be levied on extra beds.

---

### 4. Cancellation & Refund Deadlines
- **Current System Policy**:
  - Free cancellation up to 48 hours before 12:00 PM of arrival date (100% refund).
  - 50% / 1-night retention for cancellations within 24–48 hours.
  - Non-refundable within 24 hours of arrival or no-show.
- **Peak Period Policy**: Special pilgrimage dates (Mahashivratri, Shravan Mondays, Simhastha) can be marked non-refundable.
- **Owner Action Required**: Approve or adjust the refund timeframes and peak dates.

---

### 5. Advance Payment Mode (Full vs. Partial)
- **Current System Policy**: 100% advance payment via Razorpay Standard Checkout (UPI, Cards, Net Banking) to guarantee booking and prevent bogus reservations.
- **Alternative Option**: Token advance payment (e.g., 25% or 1 night's tariff) with remainder payable at reception check-in.
- **Owner Action Required**: Confirm whether 100% advance payment is desired or if partial deposit should be supported.

---

### 6. Children & Extra Bed Age Thresholds
- **Current System Policy**: Children below 5 years stay complimentary sharing existing bedding. Children aged 5–11 require extra bed reservation.
- **Owner Action Required**: Confirm age thresholds for children.

---

### 7. Razorpay Production Credentials Transition
- **Current State**: Operating in **Razorpay Test Mode** (`rzp_test_...`) with automated mock verification available for dev/testing.
- **Owner Action Required**: When ready for go-live:
  1. Complete Razorpay KYC under the hotel's business entity.
  2. Generate Live API Key ID & Secret in Razorpay Dashboard.
  3. Update `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in `server/.env`.
  4. Configure Webhook URL `https://your-domain.com/api/payments/webhook` with the webhook secret.
