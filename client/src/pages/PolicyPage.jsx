import React from "react";
import { useParams, Link } from "react-router-dom";
import PageHero from "../components/PageHero.jsx";
import { HOTEL } from "../utils/constants.js";

const POLICIES = {
  privacy: {
    title: "Privacy Policy",
    crumbs: "Privacy Policy",
    content: (
      <>
        <h3>1. Information We Collect</h3>
        <p>
          Hotel Mahamrityunjay collects personal information during room reservation and guest registration, including your full name, contact number, email address, ID proof, and payment reference. This information is required for guest verification in compliance with local police registration regulations in Ujjain.
        </p>
        <h3>2. Payment Security</h3>
        <p>
          We do not store complete debit/credit card numbers or UPI PINs on our servers. All digital transactions are processed through Razorpay's RBI-regulated, 256-bit SSL encrypted payment gateway.
        </p>
        <h3>3. Data Protection</h3>
        <p>
          Your contact details are strictly used for booking confirmations, invoices, and emergency arrival coordination. We never sell or share guest data with third-party telemarketers.
        </p>
      </>
    ),
  },
  terms: {
    title: "Terms & Conditions",
    crumbs: "Terms & Conditions",
    content: (
      <>
        <h3>1. Check-in and Check-out Times</h3>
        <p>
          Standard Check-in time is <strong>12:00 PM (Noon)</strong>. Standard Check-out time is <strong>{HOTEL.checkOut}</strong> (Note: Supplied in client brief; subject to confirmation with hotel owner). Early check-in or late check-out is strictly subject to room availability and may attract nominal charges.
        </p>
        <h3>2. Mandatory Government Identification</h3>
        <p>
          In compliance with government regulations, all adult guests must present an original valid government-issued photo ID (Aadhaar Card, Passport, Voter ID, or Driving License) at the front desk upon check-in. PAN cards are not accepted as valid identity proof.
        </p>
        <h3>3. Room Occupancy & Extra Bed Rules</h3>
        <p>
          Each Deluxe Room has a base occupancy of 2 Adults. A maximum of 3 Adults is permitted per room with an extra rollaway bed charged at ₹1,000 + GST per night.
        </p>
        <h3>4. Satvik & Peaceful Environment</h3>
        <p>
          Hotel Mahamrityunjay maintains a serene, family-friendly pilgrimage atmosphere. Consumption of alcohol and non-vegetarian food is strictly prohibited on hotel premises.
        </p>
      </>
    ),
  },
  refund: {
    title: "Cancellation & Refund Policy",
    crumbs: "Cancellation & Refund",
    content: (
      <>
        <h3>1. Cancellation Deadlines</h3>
        <p>
          - <strong>Free Cancellation:</strong> Cancellations made at least 48 hours prior to the standard check-in time (12:00 PM of the arrival date) are eligible for a 100% full refund.<br />
          - <strong>Late Cancellation:</strong> Cancellations made between 24 and 48 hours prior to arrival are subject to a 1-night room tariff retention charge.<br />
          - <strong>Same-Day / No-Show:</strong> Cancellations made within 24 hours of arrival or non-arrivals (no-shows) are non-refundable.
        </p>
        <h3>2. Refund Processing</h3>
        <p>
          Eligible refunds are processed directly to the original payment source (bank account, UPI, or card) via Razorpay within 5–7 business days from the cancellation request date.
        </p>
        <h3>3. Festive & Simhastha Peak Periods</h3>
        <p>
          Special peak reservation periods (such as Mahashivratri, Shravan Maas Mondays, and New Year) may carry non-refundable terms, which are clearly displayed during checkout.
        </p>
      </>
    ),
  },
};

export default function PolicyPage() {
  const { slug = "privacy" } = useParams();
  const current = POLICIES[slug] || POLICIES.privacy;

  return (
    <>
      <PageHero crumb={current.crumbs} title={current.title} />

      <section className="section">
        <div className="container">
          <div className="card" style={{ maxWidth: "800px", margin: "0 auto", lineHeight: "1.7" }}>
            {current.content}
            <div style={{ marginTop: "32px", borderTop: "1px solid var(--border)", paddingTop: "16px", fontSize: "0.9rem", color: "var(--muted)" }}>
              For queries regarding hotel policies or refund claims, please email us at <a href={`mailto:${HOTEL.email}`} style={{ color: "var(--walnut)", fontWeight: "600" }}>{HOTEL.email}</a>.
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
