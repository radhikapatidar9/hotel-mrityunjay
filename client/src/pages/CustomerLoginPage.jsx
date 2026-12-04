import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { FaSignInAlt, FaEnvelope, FaLock } from "react-icons/fa";
import PageHero from "../components/PageHero";
import { useAuth } from "../context/AuthContext";

export default function CustomerLoginPage() {
  const { loginCustomer } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || "/my-bookings";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await loginCustomer(email, password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || "Invalid email or password.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-transition">
      <PageHero
        title="Guest Sign In"
        subtitle="Access your Hotel Mahamrityunjay reservations and profile."
        breadcrumb="Guest Login"
      />
      <section className="portal-section">
        <div className="prem-container">
          <div className="portal-card">
            <h2 className="portal-title">Welcome Back</h2>
            <p className="portal-subtitle">
              Sign in with your guest email and password to view or manage your bookings.
            </p>

            {error && <div className="portal-alert error">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="portal-form-group">
                <label htmlFor="login-email">
                  <FaEnvelope style={{ display: "inline", marginRight: 6 }} />
                  Email Address
                </label>
                <input
                  id="login-email"
                  type="email"
                  className="portal-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                />
              </div>

              <div className="portal-form-group">
                <label htmlFor="login-password">
                  <FaLock style={{ display: "inline", marginRight: 6 }} />
                  Password
                </label>
                <input
                  id="login-password"
                  type="password"
                  className="portal-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                />
              </div>

              <button
                type="submit"
                className="prem-btn-gold"
                style={{ width: "100%", display: "inline-flex", justifyContent: "center", alignItems: "center", gap: 8 }}
                disabled={submitting}
              >
                <FaSignInAlt />
                {submitting ? "Signing In..." : "Sign In"}
              </button>
            </form>

            <div style={{ marginTop: 20, fontSize: "0.9rem", color: "#57534e", textAlign: "center" }}>
              <p style={{ marginBottom: 8 }}>
                New guest?{" "}
                <Link to="/register" style={{ color: "#b8873b", fontWeight: 600 }}>
                  Create an Account
                </Link>
              </p>
              <p>
                Booked as a guest?{" "}
                <Link to="/track-booking" style={{ color: "#b8873b", fontWeight: 600 }}>
                  Track Booking by Reference
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
