import React from "react";
import { Link, useLocation } from "react-router-dom";
import { FaExclamationTriangle, FaRedo, FaPhoneAlt } from "react-icons/fa";
import PageHero from "../components/PageHero";
import { HOTEL } from "../utils/constants";

export default function BookingFailurePage() {
  const location = useLocation();
  const reason = location.state?.reason || "Your payment was not completed or could not be verified.";
  const bookingReference = location.state?.bookingReference || "";

  return (
    <div className="page-transition">
      <PageHero
        title="Payment Incomplete"
        subtitle="Your reservation was not confirmed yet."
        breadcrumb="Payment Status"
      />
      <section className="portal-section">
        <div className="prem-container">
          <div className="portal-card">
            <div style={{ textAlign: "center", marginBottom: 20 }}>
              <FaExclamationTriangle size={48} color="#d97706" style={{ margin: "0 auto 12px" }} />
              <h2 className="portal-title">Payment Pending or Failed</h2>
              <p style={{ color: "#57534e", fontSize: "0.95rem" }}>{reason}</p>
            </div>

            {bookingReference && (
              <div className="portal-alert warning">
                Reference: <strong>{bookingReference}</strong>. If an amount was debited by your bank, our automated webhook will reconcile it within minutes, or any temporary room hold will be released safely.
              </div>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 20 }}>
              <Link to="/book" className="prem-btn-gold" style={{ display: "inline-flex", justifyContent: "center", alignItems: "center", gap: 8 }}>
                <FaRedo /> Try Booking Again
              </Link>
              <Link to="/track-booking" className="prem-btn-outline" style={{ textAlign: "center" }}>
                Check Booking Status
              </Link>
              <Link to="/" className="prem-btn-outline" style={{ textAlign: "center" }}>
                ← Back to Home
              </Link>
              <a
                href={`tel:${HOTEL.phone.replace(/\s+/g, "")}`}
                style={{ textAlign: "center", color: "#b8873b", fontWeight: 600, fontSize: "0.9rem", marginTop: 6 }}
              >
                <FaPhoneAlt style={{ display: "inline", marginRight: 6 }} />
                Need help? Call {HOTEL.phone}
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
