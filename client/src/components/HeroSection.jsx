import React from "react";
import { Link } from "react-router-dom";
import { MapPin, ArrowRight, CalendarCheck } from "lucide-react";
import { HOTEL } from "../utils/constants";
import { hotelExterior, hotelLogo } from "../assets";

export default function HeroSection() {
  return (
    <section className="prem-hero">
      {/* Background Image with Dark Cinematic Gradient Overlay */}
      <div className="prem-hero-bg">
        <img
          src={hotelExterior}
          alt="Hotel Mahamrityunjay Exterior Night View with Glowing Signage in Ujjain"
          className="prem-hero-img"
          loading="eager"
          fetchPriority="high"
          decoding="sync"
        />
        <div className="prem-hero-overlay" />
      </div>

      <div className="prem-container prem-hero-content">
        {/* Official Hotel Logo */}
        <div className="prem-hero-logo-wrap">
          <div className="prem-hero-logo-ring">
            <img
              src={hotelLogo}
              alt="Hotel Mahamrityunjay Official Logo"
              className="prem-hero-logo"
            />
          </div>
        </div>

        {/* Location Badge */}
        <div className="prem-location-badge">
          <MapPin size={13} color="#C99A43" />
          <span>{HOTEL.locationLabel || "Ujjain, Madhya Pradesh"}</span>
        </div>

        {/* Main Title — Single Line on Desktop */}
        <h1 className="prem-hero-title">
          Hotel Mahamrityunjay
        </h1>

        {/* Subtle Gold Divider */}
        <div className="prem-hero-divider" aria-hidden="true">
          <span className="prem-hero-divider-line" />
          <span className="prem-hero-divider-diamond" />
          <span className="prem-hero-divider-line" />
        </div>

        {/* Subtitle / Description */}
        <p className="prem-hero-subtitle">
          Experience a peaceful and comfortable stay in the sacred city of Ujjain, where warm hospitality meets the serenity of Mahakal&apos;s divine surroundings.
        </p>

        {/* CTA Buttons */}
        <div className="prem-hero-actions">
          <Link to="/book?room=deluxe" className="prem-hero-cta">
            <span>Book Your Stay</span>
            <ArrowRight size={16} />
          </Link>
          <a href="#booking-search" className="prem-hero-cta-secondary">
            <CalendarCheck size={16} />
            <span>Check Availability</span>
          </a>
        </div>
      </div>
    </section>
  );
}
