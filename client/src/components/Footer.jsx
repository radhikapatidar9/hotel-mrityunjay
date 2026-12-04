import React from "react";
import { Link } from "react-router-dom";
import { Phone, Mail, User, MapPin, ShieldCheck } from "lucide-react";
import HotelLogo from "./HotelLogo";
import { HOTEL } from "../utils/constants";

export default function Footer() {
  return (
    <footer className="prem-footer">
      <div className="prem-container">
        <div className="prem-footer-grid">
          {/* Column 1: Brand & Address */}
          <div className="prem-footer-col brand-col">
            <Link to="/" className="prem-footer-brand" aria-label="Hotel Mahamrityunjay">
              <HotelLogo height={42} />
            </Link>
            <p className="prem-footer-desc">
              Comfortable, clean, and peaceful stay in the holy city of Ujjain, minutes from Shri Mahakaleshwar Temple.
            </p>
            <div style={{ display: "flex", gap: "8px", alignItems: "flex-start", marginTop: "12px", fontSize: "0.85rem", color: "#C5B299" }}>
              <MapPin size={15} color="#C99A43" style={{ flexShrink: 0, marginTop: "2px" }} />
              <span>{HOTEL.address}</span>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="prem-footer-col">
            <h3 className="prem-footer-heading">Quick Links</h3>
            <ul className="prem-footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/rooms">Rooms (22 Deluxe)</Link></li>
              <li><a href="/#about">About Hotel</a></li>
              <li><a href="/#amenities">Amenities</a></li>
              <li><Link to="/facilities">Facilities</Link></li>
              <li><Link to="/explore">Explore Ujjain</Link></li>
              <li><Link to="/contact">Contact</Link></li>
            </ul>
          </div>

          {/* Column 3: Confirmed Hotel Contact */}
          <div className="prem-footer-col">
            <h3 className="prem-footer-heading" style={{ gap: "8px" }}>
              <Phone size={14} color="#C99A43" />
              Hotel Contact
            </h3>
            <ul className="prem-footer-contact">
              <li>
                <Phone size={13} className="contact-icon" />
                <a href={`tel:${HOTEL.phone.replace(/\s+/g, "")}`}>
                  {HOTEL.phone} (Hotel)
                </a>
              </li>
              {HOTEL.alternatePhone && (
                <li>
                  <Phone size={13} className="contact-icon" />
                  <a href={`tel:${HOTEL.alternatePhone.replace(/\s+/g, "")}`}>
                    {HOTEL.alternatePhone} (Alternate)
                  </a>
                </li>
              )}
              <li>
                <Mail size={13} className="contact-icon" />
                <a href={`mailto:${HOTEL.email}`}>
                  {HOTEL.email}
                </a>
              </li>
              <li style={{ marginTop: "6px", fontSize: "0.82rem", color: "#C5B299" }}>
                <span>Check-in: 12:00 PM (Noon)</span>
              </li>
              <li style={{ fontSize: "0.82rem", color: "#C5B299" }}>
                <span>Check-out: Pending Confirmation</span>
              </li>
            </ul>
          </div>

          {/* Column 4: Confirmed Owner Details */}
          <div className="prem-footer-col">
            <h3 className="prem-footer-heading">Owner Details</h3>
            <ul className="prem-footer-contact">
              <li>
                <User size={13} className="contact-icon" />
                <span>{HOTEL.ownerName}</span>
              </li>
              <li>
                <Phone size={13} className="contact-icon" />
                <a href={`tel:${(HOTEL.ownerPhone || "87706-00929").replace(/\s+/g, "")}`}>
                  {HOTEL.ownerPhone}
                </a>
              </li>
              <li>
                <Mail size={13} className="contact-icon" />
                <a href={`mailto:${HOTEL.ownerEmail}`}>
                  {HOTEL.ownerEmail}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Sub-Footer Bar */}
        <div className="prem-footer-bottom">
          <p className="prem-footer-copy">
            © {new Date().getFullYear()} Hotel Mahamrityunjay, Ujjain. All rights reserved.
          </p>

          <div className="prem-footer-legal">
            <Link to="/track-booking">Track Booking</Link>
            <span>·</span>
            <Link to="/my-bookings">My Bookings</Link>
            <span>·</span>
            <Link to="/policy/privacy">Privacy Policy</Link>
            <span>·</span>
            <Link to="/policy/terms">Terms &amp; Conditions</Link>
            <span>·</span>
            <Link to="/policy/refund">Cancellation Policy</Link>
            <span>·</span>
            <Link to="/admin/login" className="prem-staff-portal-link" style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
              <ShieldCheck size={12} />
              Staff Login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
