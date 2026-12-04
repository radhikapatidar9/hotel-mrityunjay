import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaCalendarAlt, FaSignOutAlt, FaUserEdit, FaTimesCircle, FaCheckCircle } from "react-icons/fa";
import PageHero from "../components/PageHero";
import { useAuth } from "../context/AuthContext";
import { getMyBookings, cancelBookingByReference, customerUpdateMe } from "../services/api";

export default function MyBookingsPage() {
  const { customer, customerLoading, isCustomerLoggedIn, logoutCustomer, refreshCustomer } = useAuth();
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [activeTab, setActiveTab] = useState("bookings");

  const [profileForm, setProfileForm] = useState({ name: "", phone: "", city: "", gstNumber: "" });

  useEffect(() => {
    if (!customerLoading && !isCustomerLoggedIn) {
      navigate("/login", { state: { from: "/my-bookings" }, replace: true });
    }
  }, [customerLoading, isCustomerLoggedIn, navigate]);

  useEffect(() => {
    if (customer) {
      setProfileForm({
        name: customer.name || "",
        phone: customer.phone || "",
        city: customer.city || "",
        gstNumber: customer.gstNumber || "",
      });
    }
  }, [customer]);

  const loadBookings = async () => {
    setLoading(true);
    try {
      const res = await getMyBookings();
      setBookings(res.bookings || []);
    } catch (err) {
      setError(err.message || "Could not load your bookings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isCustomerLoggedIn) {
      loadBookings();
    }
  }, [isCustomerLoggedIn]);

  const handleCancel = async (reference) => {
    if (!window.confirm(`Cancel reservation ${reference}? Room inventory will be released.`)) return;
    setError("");
    setMessage("");
    try {
      const res = await cancelBookingByReference(reference, { reason: "Cancelled by guest from portal" });
      setMessage(res.message || `Booking ${reference} cancelled.`);
      loadBookings();
    } catch (err) {
      setError(err.message || "Could not cancel booking.");
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      await customerUpdateMe(profileForm);
      await refreshCustomer();
      setMessage("Profile updated successfully.");
    } catch (err) {
      setError(err.message || "Failed to update profile.");
    }
  };

  if (customerLoading) {
    return (
      <section className="portal-section">
        <div className="prem-container">
          <div className="portal-card wide">
            <div className="skeleton-box" style={{ height: 32, width: "40%", marginBottom: 16 }} />
            <div className="skeleton-box" style={{ height: 120, width: "100%" }} />
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="page-transition">
      <PageHero
        title={`Welcome, ${customer?.name || "Guest"}`}
        subtitle="Manage your reservations, view payment receipts, and update your profile."
        breadcrumb="My Bookings"
      />
      <section className="portal-section">
        <div className="prem-container">
          <div className="portal-card wide">
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 20 }}>
              <div style={{ display: "flex", gap: 10 }}>
                <button
                  type="button"
                  className={activeTab === "bookings" ? "prem-btn-gold" : "prem-btn-outline"}
                  onClick={() => setActiveTab("bookings")}
                >
                  <FaCalendarAlt style={{ display: "inline", marginRight: 6 }} />
                  My Bookings ({bookings.length})
                </button>
                <button
                  type="button"
                  className={activeTab === "profile" ? "prem-btn-gold" : "prem-btn-outline"}
                  onClick={() => setActiveTab("profile")}
                >
                  <FaUserEdit style={{ display: "inline", marginRight: 6 }} />
                  My Profile
                </button>
              </div>

              <button
                type="button"
                onClick={async () => {
                  await logoutCustomer();
                  navigate("/");
                }}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  background: "transparent",
                  border: "1px solid #d7cbb8",
                  borderRadius: 8,
                  padding: "8px 14px",
                  cursor: "pointer",
                  color: "#57534e",
                }}
              >
                <FaSignOutAlt /> Sign Out
              </button>
            </div>

            {error && <div className="portal-alert error">{error}</div>}
            {message && <div className="portal-alert success">{message}</div>}

            {activeTab === "bookings" && (
              <>
                {loading ? (
                  <div className="booking-list-grid">
                    <div className="skeleton-box" style={{ height: 110 }} />
                    <div className="skeleton-box" style={{ height: 110 }} />
                  </div>
                ) : bookings.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "36px 16px" }}>
                    <p style={{ color: "#6b5d4d", marginBottom: 18 }}>
                      You do not have any bookings linked to <strong>{customer?.email}</strong> yet.
                    </p>
                    <Link to="/book" className="prem-btn-gold">
                      Book Your Stay
                    </Link>
                  </div>
                ) : (
                  <div className="booking-list-grid">
                    {bookings.map((b) => (
                      <div key={b.bookingReference} className="booking-item-card">
                        <div>
                          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                            <strong style={{ fontSize: "1.05rem", color: "#2b1d0c" }}>{b.bookingReference}</strong>
                            <span className={`status-pill ${b.status}`}>
                              {b.status === "confirmed" && <FaCheckCircle />}
                              {b.status}
                            </span>
                          </div>
                          <p style={{ margin: "4px 0", color: "#57534e", fontSize: "0.92rem" }}>
                            {b.roomName} · {b.roomQuantity} Room{b.roomQuantity > 1 ? "s" : ""} · {b.nights} Night{b.nights > 1 ? "s" : ""}
                          </p>
                          <p style={{ margin: "4px 0", color: "#78716c", fontSize: "0.88rem" }}>
                            Check-in: <strong>{b.checkInDate}</strong> · Check-out: <strong>{b.checkOutDate}</strong>
                          </p>
                        </div>

                        <div style={{ textAlign: "right", display: "flex", flexDirection: "column", justifyContent: "space-between", alignItems: "flex-end", gap: 8 }}>
                          <div>
                            <div style={{ fontSize: "0.8rem", color: "#78716c" }}>Total Payable</div>
                            <strong style={{ fontSize: "1.2rem", color: "#b8873b" }}>
                              ₹{Math.round((b.pricing?.totalAmountPaise || 0) / 100).toLocaleString("en-IN")}
                            </strong>
                          </div>

                          <div style={{ display: "flex", gap: 8 }}>
                            <Link
                              to={`/booking-success/${b.bookingReference}`}
                              style={{
                                fontSize: "0.85rem",
                                padding: "6px 12px",
                                borderRadius: 6,
                                border: "1px solid #b8873b",
                                color: "#b8873b",
                                fontWeight: 600,
                              }}
                            >
                              View Details
                            </Link>
                            {(b.status === "confirmed" || b.status === "hold") && (
                              <button
                                type="button"
                                onClick={() => handleCancel(b.bookingReference)}
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: 4,
                                  fontSize: "0.85rem",
                                  padding: "6px 12px",
                                  borderRadius: 6,
                                  border: "1px solid #ef4444",
                                  background: "transparent",
                                  color: "#dc2626",
                                  cursor: "pointer",
                                  fontWeight: 600,
                                }}
                              >
                                <FaTimesCircle /> Cancel
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {activeTab === "profile" && (
              <form onSubmit={handleProfileSave} style={{ maxWidth: 520 }}>
                <div className="portal-form-group">
                  <label htmlFor="prof-email">Email Address</label>
                  <input id="prof-email" type="email" className="portal-input" value={customer?.email || ""} disabled />
                </div>
                <div className="portal-form-group">
                  <label htmlFor="prof-name">Full Name</label>
                  <input
                    id="prof-name"
                    type="text"
                    className="portal-input"
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                    required
                  />
                </div>
                <div className="portal-form-group">
                  <label htmlFor="prof-phone">Mobile Number</label>
                  <input
                    id="prof-phone"
                    type="tel"
                    className="portal-input"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                    required
                  />
                </div>
                <div className="portal-form-group">
                  <label htmlFor="prof-city">City</label>
                  <input
                    id="prof-city"
                    type="text"
                    className="portal-input"
                    value={profileForm.city}
                    onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                  />
                </div>
                <div className="portal-form-group">
                  <label htmlFor="prof-gst">GST Number (Optional)</label>
                  <input
                    id="prof-gst"
                    type="text"
                    className="portal-input"
                    value={profileForm.gstNumber}
                    onChange={(e) => setProfileForm({ ...profileForm, gstNumber: e.target.value.toUpperCase() })}
                  />
                </div>
                <button type="submit" className="prem-btn-gold">
                  Save Profile
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
