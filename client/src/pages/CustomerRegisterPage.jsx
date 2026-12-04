import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaUserPlus, FaUser, FaEnvelope, FaPhone, FaLock, FaMapMarkerAlt } from "react-icons/fa";
import PageHero from "../components/PageHero";
import { useAuth } from "../context/AuthContext";

export default function CustomerRegisterPage() {
  const { registerCustomer } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    city: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      await registerCustomer({
        name: form.name,
        email: form.email,
        phone: form.phone,
        city: form.city,
        password: form.password,
      });
      navigate("/my-bookings", { replace: true });
    } catch (err) {
      setError(err.message || "Registration failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-transition">
      <PageHero
        title="Create Guest Account"
        subtitle="Register to manage your stays, view receipts, and book faster."
        breadcrumb="Register"
      />
      <section className="portal-section">
        <div className="prem-container">
          <div className="portal-card">
            <h2 className="portal-title">Guest Registration</h2>
            <p className="portal-subtitle">
              Create your personal account with Hotel Mahamrityunjay, Ujjain.
            </p>

            {error && <div className="portal-alert error">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="portal-form-group">
                <label htmlFor="reg-name">
                  <FaUser style={{ display: "inline", marginRight: 6 }} />
                  Full Name
                </label>
                <input
                  id="reg-name"
                  type="text"
                  className="portal-input"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Your full name"
                  required
                />
              </div>

              <div className="portal-form-group">
                <label htmlFor="reg-email">
                  <FaEnvelope style={{ display: "inline", marginRight: 6 }} />
                  Email Address
                </label>
                <input
                  id="reg-email"
                  type="email"
                  className="portal-input"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  required
                />
              </div>

              <div className="portal-form-group">
                <label htmlFor="reg-phone">
                  <FaPhone style={{ display: "inline", marginRight: 6 }} />
                  Mobile Number (10 digits)
                </label>
                <input
                  id="reg-phone"
                  type="tel"
                  className="portal-input"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="9876543210"
                  required
                />
              </div>

              <div className="portal-form-group">
                <label htmlFor="reg-city">
                  <FaMapMarkerAlt style={{ display: "inline", marginRight: 6 }} />
                  City (Optional)
                </label>
                <input
                  id="reg-city"
                  type="text"
                  className="portal-input"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="e.g. Indore, Bhopal, Delhi"
                />
              </div>

              <div className="portal-form-group">
                <label htmlFor="reg-pass">
                  <FaLock style={{ display: "inline", marginRight: 6 }} />
                  Password (min 6 characters)
                </label>
                <input
                  id="reg-pass"
                  type="password"
                  className="portal-input"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  minLength={6}
                  required
                />
              </div>

              <div className="portal-form-group">
                <label htmlFor="reg-confirm">
                  <FaLock style={{ display: "inline", marginRight: 6 }} />
                  Confirm Password
                </label>
                <input
                  id="reg-confirm"
                  type="password"
                  className="portal-input"
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  minLength={6}
                  required
                />
              </div>

              <button
                type="submit"
                className="prem-btn-gold"
                style={{ width: "100%", display: "inline-flex", justifyContent: "center", alignItems: "center", gap: 8 }}
                disabled={submitting}
              >
                <FaUserPlus />
                {submitting ? "Creating Account..." : "Create Account"}
              </button>
            </form>

            <p style={{ marginTop: 20, fontSize: "0.9rem", color: "#57534e", textAlign: "center" }}>
              Already have an account?{" "}
              <Link to="/login" style={{ color: "#b8873b", fontWeight: 600 }}>
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
