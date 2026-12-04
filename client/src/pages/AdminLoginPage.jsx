import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(email, password);
      navigate("/admin");
    } catch (err) {
      console.error("Login failed:", err);
      setError(err.message || "Authentication failed. Invalid staff credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#161311",
        padding: "20px",
      }}
    >
      <div
        className="card"
        style={{
          width: "100%",
          maxWidth: "420px",
          backgroundColor: "#ffffff",
          borderRadius: "8px",
          padding: "36px 30px",
          boxShadow: "0 20px 40px rgba(0,0,0,0.3)",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: "26px" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: "44px",
              height: "44px",
              border: "1px solid #b8873b",
              transform: "rotate(45deg)",
              marginBottom: "16px",
            }}
          >
            <span
              style={{
                transform: "rotate(-45deg)",
                fontFamily: "var(--serif)",
                fontSize: "1.2rem",
                fontWeight: 600,
                color: "#b8873b",
              }}
            >
              M
            </span>
          </div>

          <h2
            style={{
              fontFamily: "var(--serif)",
              fontSize: "1.1rem",
              letterSpacing: "0.15em",
              margin: 0,
              color: "#161311",
            }}
          >
            MAHAMRITYUNJAY
          </h2>
          <small
            style={{
              letterSpacing: "0.2em",
              color: "#888",
              fontSize: "0.68rem",
              textTransform: "uppercase",
              display: "block",
              marginTop: "4px",
            }}
          >
            Staff & Manager Portal
          </small>

          <h3
            style={{
              fontFamily: "var(--serif)",
              fontSize: "1.3rem",
              fontWeight: 400,
              marginTop: "20px",
              marginBottom: 0,
              color: "#222",
            }}
          >
            Staff & Manager Login
          </h3>
        </div>

        {error && (
          <div
            style={{
              padding: "10px 14px",
              backgroundColor: "#fff0f0",
              color: "#c92a2a",
              border: "1px solid #ffc9c9",
              borderRadius: "4px",
              fontSize: "0.85rem",
              marginBottom: "18px",
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="input" style={{ marginBottom: "16px" }}>
            <label
              style={{
                fontSize: "0.75rem",
                letterSpacing: "0.08em",
                fontWeight: 600,
                color: "#555",
                textTransform: "uppercase",
                marginBottom: "6px",
                display: "block",
              }}
            >
              Email or Mobile
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@hotelmahamrityunjay.com"
              required
              style={{
                width: "100%",
                padding: "10px 14px",
                border: "1px solid #ddd",
                borderRadius: "4px",
                fontSize: "0.95rem",
              }}
            />
          </div>

          <div className="input" style={{ marginBottom: "22px" }}>
            <label
              style={{
                fontSize: "0.75rem",
                letterSpacing: "0.08em",
                fontWeight: 600,
                color: "#555",
                textTransform: "uppercase",
                marginBottom: "6px",
                display: "block",
              }}
            >
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              style={{
                width: "100%",
                padding: "10px 14px",
                border: "1px solid #ddd",
                borderRadius: "4px",
                fontSize: "0.95rem",
              }}
            />
          </div>

          <button
            type="submit"
            className="btn btn-gold"
            disabled={loading}
            style={{
              width: "100%",
              padding: "12px",
              fontSize: "0.85rem",
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              fontWeight: 600,
            }}
          >
            {loading ? "Authenticating…" : "Log In to Dashboard"}
          </button>
        </form>

        <div style={{ textAlign: "center", marginTop: "24px" }}>
          <p
            style={{
              fontSize: "0.78rem",
              color: "#777",
              lineHeight: 1.5,
              marginBottom: "16px",
            }}
          >
            Authorized access only for Hotel Mahamrityunjay front desk, housekeeping and management.
          </p>

          <Link
            to="/"
            style={{
              fontSize: "0.8rem",
              color: "#b8873b",
              textDecoration: "none",
              letterSpacing: "0.06em",
              fontWeight: 600,
              textTransform: "uppercase",
            }}
          >
            ← Back to Hotel Website
          </Link>
        </div>
      </div>
    </div>
  );
}
