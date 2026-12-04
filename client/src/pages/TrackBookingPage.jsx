import React, { useState } from "react";
import { FaSearch, FaTimesCircle } from "react-icons/fa";
import PageHero from "../components/PageHero";
import { getBookingByReference, cancelBookingByReference } from "../services/api";

export default function TrackBookingPage() {
  const [reference, setReference] = useState("");
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setBooking(null);
    setLoading(true);
    try {
      const isEmail = emailOrPhone.includes("@");
      const verification = isEmail ? { email: emailOrPhone.trim() } : { phone: emailOrPhone.trim() };
      const res = await getBookingByReference(reference.trim().toUpperCase(), verification);
      if (res.success && res.booking) {
        setBooking(res.booking);
      }
    } catch (err) {
      setError(err.message || "Could not verify booking details.");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!booking) return;
    if (!window.confirm(`Cancel booking ${booking.bookingReference}?`)) return;
    setError("");
    setMessage("");
    try {
      const isEmail = emailOrPhone.includes("@");
      const verification = isEmail ? { email: emailOrPhone.trim() } : { phone: emailOrPhone.trim() };
      const res = await cancelBookingByReference(booking.bookingReference, {
        ...verification,
        reason: "Cancelled by guest via booking lookup",
      });
      setMessage(res.message || "Booking cancelled.");
      setBooking({ ...booking, status: "cancelled" });
    } catch (err) {
      setError(err.message || "Failed to cancel booking.");
    }
  };

  return (
    <div className="page-transition">
      <PageHero
        title="Track Your Reservation"
        subtitle="Enter your booking reference and matching guest email or phone number."
        breadcrumb="Track Booking"
      />
      <section className="portal-section">
        <div className="prem-container">
          <div className="portal-card">
            <h2 className="portal-title">Reservation Lookup</h2>
            <p className="portal-subtitle">
              For your privacy, booking details require verification with the email or mobile number used at booking.
            </p>

            {error && <div className="portal-alert error">{error}</div>}
            {message && <div className="portal-alert success">{message}</div>}

            <form onSubmit={handleSearch}>
              <div className="portal-form-group">
                <label htmlFor="track-ref">Booking Reference</label>
                <input
                  id="track-ref"
                  type="text"
                  className="portal-input"
                  placeholder="e.g. HM-2026-XXXX"
                  value={reference}
                  onChange={(e) => setReference(e.target.value.toUpperCase())}
                  required
                />
              </div>

              <div className="portal-form-group">
                <label htmlFor="track-verify">Guest Email or 10-Digit Mobile Number</label>
                <input
                  id="track-verify"
                  type="text"
                  className="portal-input"
                  placeholder="email@example.com or 9876543210"
                  value={emailOrPhone}
                  onChange={(e) => setEmailOrPhone(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                className="prem-btn-gold"
                style={{ width: "100%", display: "inline-flex", justifyContent: "center", alignItems: "center", gap: 8 }}
                disabled={loading}
              >
                <FaSearch />
                {loading ? "Checking..." : "View Booking Status"}
              </button>
            </form>

            {booking && (
              <div style={{ marginTop: 24, paddingTop: 20, borderTop: "1px solid #e7dfd1" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <strong style={{ fontSize: "1.1rem", color: "#2b1d0c" }}>{booking.bookingReference}</strong>
                  <span className={`status-pill ${booking.status}`}>{booking.status}</span>
                </div>
                <p style={{ margin: "4px 0", fontSize: "0.92rem" }}>
                  <strong>Guest:</strong> {booking.guestName}
                </p>
                <p style={{ margin: "4px 0", fontSize: "0.92rem" }}>
                  <strong>Stay:</strong> {booking.checkInDate} to {booking.checkOutDate} ({booking.nights} nights)
                </p>
                <p style={{ margin: "4px 0", fontSize: "0.92rem" }}>
                  <strong>Room:</strong> {booking.roomName} × {booking.roomQuantity}
                </p>
                <p style={{ margin: "4px 0", fontSize: "0.92rem" }}>
                  <strong>Payment Status:</strong> {booking.paymentStatus}
                </p>
                <p style={{ margin: "8px 0 14px", fontSize: "1.05rem", color: "#b8873b", fontWeight: 700 }}>
                  Total: ₹{Math.round((booking.pricing?.totalAmountPaise || 0) / 100).toLocaleString("en-IN")}
                </p>

                {(booking.status === "confirmed" || booking.status === "hold") && (
                  <button
                    type="button"
                    onClick={handleCancel}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      padding: "8px 14px",
                      borderRadius: 6,
                      border: "1px solid #ef4444",
                      background: "transparent",
                      color: "#dc2626",
                      cursor: "pointer",
                      fontWeight: 600,
                    }}
                  >
                    <FaTimesCircle /> Cancel Reservation
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
