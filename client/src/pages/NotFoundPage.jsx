import React from "react";
import { Link } from "react-router-dom";
import { FaHome, FaBed } from "react-icons/fa";
import PageHero from "../components/PageHero";

export default function NotFoundPage() {
  return (
    <div className="page-transition">
      <PageHero
        title="404 — Page Not Found"
        subtitle="The page you are looking for does not exist or has been moved."
        breadcrumb="404"
      />
      <section className="portal-section">
        <div className="prem-container">
          <div className="portal-card" style={{ textAlign: "center" }}>
            <h2 className="portal-title" style={{ fontSize: "3rem", color: "#b8873b" }}>
              404
            </h2>
            <p className="portal-subtitle">
              We couldn&apos;t find the page you requested. Explore our Deluxe Rooms or return to the homepage.
            </p>
            <div style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 12 }}>
              <Link to="/" className="prem-btn-gold" style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                <FaHome /> Back to Home
              </Link>
              <Link to="/rooms" className="prem-btn-outline" style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                <FaBed /> View Deluxe Room
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
