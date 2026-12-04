import React, { useEffect, useState } from "react";
import { Link, useParams, useSearchParams, useLocation } from "react-router-dom";
import { FaCheckCircle, FaPrint, FaHotel, FaPhoneAlt } from "react-icons/fa";
import PageHero from "../components/PageHero";
import { HOTEL } from "../utils/constants";
import { getBookingByReference } from "../services/api";

export default function BookingSuccessPage() {
  const { reference } = useParams();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const stateBooking = location.state?.booking || null;

  const [booking, setBooking] = useState(stateBooking);
  const [loading, setLoading] = useState(!stateBooking);
  const [error, setError] = useState("");

  useEffect(() => {
    if (stateBooking || !reference) return;
    const email = searchParams.get("email") || "";
    const phone = searchParams.get("phone") || "";
    async function load() {
      try {
        const res = await getBookingByReference(reference, email ? { email } : phone ? { phone } : {});
        if (res.success && res.booking) setBooking(res.booking);
      } catch (err) {
        setError(err.message || "Could not load booking details.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [reference, searchParams, stateBooking]);

  return (
    <div className="page-transition">
      <PageHero
        title="Booking Confirmed"
        subtitle="Thank you for choosing Hotel Mahamrityunjay, Ujjain."
        breadcrumb="Booking Confirmation"
      />
      <section className="portal-section">
        <div className="prem-container">
          <div className="portal-card wide">
            {loading ? (
              <div className="skeleton-box" style={{ height: 220 }} />
            ) : error ? (
              <div className="portal-alert warning">
                <p style={{ marginBottom: 12 }}>{error}</p>
                <Link to="/track-booking" className="prem-btn-gold">
                  Verify &amp; View Booking
                </Link>
              </div>
            ) : (
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 20 }}>
                  <FaCheckCircle size={40} color="#16a34a" />
                  <div>
                    <h2 className="portal-title" style={{ margin: 0 }}>
                      Reservation Confirmed!
                    </h2>
                    <p style={{ margin: 0, color: "#57534e" }}>
                      Reference: <strong style={{ color: "#b8873b" }}>{booking?.bookingReference || reference}</strong> · Payment Verified
                    </p>
                  </div>
                </div>

                {booking && (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16, padding: 20, background: "#fffdf9", border: "1px solid #e7dfd1", borderRadius: 10, marginBottom: 22 }}>
                    <div>
                      <div style={{ fontSize: "0.8rem", color: "#78716c" }}>Guest Name</div>
                      <strong>{booking.guestName}</strong>
                    </div>
                    <div>
                      <div style={{ fontSize: "0.8rem", color: "#78716c" }}>Room &amp; Guests</div>
                      <strong>
                        {booking.roomName || "Deluxe Room"} × {booking.roomQuantity || 1} ({booking.adults} Adults)
                      </strong>
                    </div>
                    <div>
                      <div style={{ fontSize: "0.8rem", color: "#78716c" }}>Check-in / Check-out</div>
                      <strong>
                        {booking.checkInDate} → {booking.checkOutDate} ({booking.nights} Nights)
                      </strong>
                    </div>
                    <div>
                      <div style={{ fontSize: "0.8rem", color: "#78716c" }}>Total Paid</div>
                      <strong style={{ color: "#b8873b", fontSize: "1.15rem" }}>
                        ₹{Math.round((booking.pricing?.totalAmountPaise || booking.totalAmountPaise || 0) / 100).toLocaleString("en-IN")}
                      </strong>
                    </div>
                  </div>
                )}

                <div className="portal-alert success">
                  A confirmation email has been queued for your registered email address. Check-in starts at {HOTEL.checkIn}.
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 20 }}>
                  <button type="button" onClick={() => window.print()} className="prem-btn-gold" style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                    <FaPrint /> Print Voucher
                  </button>
                  <Link to="/my-bookings" className="prem-btn-outline" style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                    <FaHotel /> View My Bookings
                  </Link>
                  <a href={`tel:${HOTEL.phone.replace(/\s+/g, "")}`} className="prem-btn-outline" style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                    <FaPhoneAlt /> Call Reception ({HOTEL.phone})
                  </a>
                  <Link to="/" className="prem-btn-outline" style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                    ← Back to Home
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
