import React from "react";
import { hotelLogo } from "../assets";

export default function HotelLogo({ className = "", height = 40, showText = true }) {
  return (
    <div className={`prem-brand-wrapper ${className}`}>
      <div className="prem-brand-logo-frame">
        <img
          src={hotelLogo}
          alt="Hotel Mahamrityunjay Official Logo"
          className="prem-brand-logo-img"
          style={{ height: `${height}px`, width: "auto", objectFit: "contain" }}
          loading="eager"
        />
      </div>
      {showText && (
        <div className="prem-brand-text">
          <span className="brand-title">HOTEL</span>
          <span className="brand-name">MAHAMRITYUNJAY</span>
          <span className="brand-city">UJJAIN</span>
        </div>
      )}
    </div>
  );
}
