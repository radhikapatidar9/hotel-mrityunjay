import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Phone, Menu, X, Globe, User } from "lucide-react";
import HotelLogo from "./HotelLogo";
import { HOTEL } from "../utils/constants";
import { useLanguage } from "../context/LanguageContext";
import { useAuth } from "../context/AuthContext";

export default function Header() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { lang, setLang, t } = useLanguage();
  const { isCustomerLoggedIn, customer } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/rooms", label: "Rooms" },
    { href: "/#amenities", label: "Amenities", sectionId: "amenities" },
    { href: "/#glimpse", label: "Gallery", sectionId: "glimpse" },
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
  ];

  const handleNavClick = (e, link) => {
    if (link.sectionId) {
      e.preventDefault();
      setDrawerOpen(false);

      if (location.pathname === "/") {
        const target =
          document.getElementById(link.sectionId) ||
          (link.sectionId === "glimpse" ? document.getElementById("gallery") : null);
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
          window.history.pushState(null, "", `#${link.sectionId}`);
        }
      } else {
        navigate(`/#${link.sectionId}`);
      }
    } else {
      setDrawerOpen(false);
    }
  };

  const isActive = (href) => {
    if (href === "/" && location.pathname === "/" && !location.hash) return true;
    if (href.includes("#")) {
      const hash = href.substring(href.indexOf("#"));
      return (
        location.pathname === "/" &&
        (location.hash === hash ||
          (hash === "#glimpse" && (location.hash === "#glimpse" || location.hash === "#gallery")))
      );
    }
    if (href !== "/" && location.pathname.startsWith(href) && !href.includes("#")) return true;
    return false;
  };

  return (
    <>
      <header className={`prem-header ${scrolled ? "scrolled" : ""}`}>
        <div className="prem-header-inner">
          {/* Brand Logo & Name */}
          <Link to="/" className="prem-brand" aria-label="Hotel Mahamrityunjay Homepage">
            <HotelLogo height={38} />
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="prem-nav" aria-label="Main Navigation">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.href}
                className={`prem-nav-link ${isActive(link.href) ? "active" : ""}`}
                onClick={(e) => handleNavClick(e, link)}
              >
                {link.label}
                {isActive(link.href) && <span className="active-dot" />}
              </Link>
            ))}
          </nav>

          {/* Actions: Phone Pill + Book Now CTA + Mobile Toggle */}
          <div className="prem-actions">
            {/* Clickable Phone Pill Badge */}
            

            {/* Language Switcher */}
            <div className="prem-lang-pill" title="Switch Language">
              <button
                type="button"
                onClick={() => setLang("en")}
                className={lang === "en" ? "active" : ""}
                aria-label="English"
              >
                EN
              </button>
              <span className="divider">|</span>
              <button
                type="button"
                onClick={() => setLang("hi")}
                className={lang === "hi" ? "active" : ""}
                aria-label="Hindi"
              >
                हिं
              </button>
            </div>

            {/* Customer Account / My Bookings Link */}
            <Link
              to={isCustomerLoggedIn ? "/my-bookings" : "/login"}
              className="prem-nav-account"
              title={isCustomerLoggedIn ? "View My Bookings" : "Guest Sign In"}
            >
              <User size={13} />
              <span>{isCustomerLoggedIn ? customer?.name?.split(" ")[0] || "Account" : "Sign In"}</span>
            </Link>

            {/* Gold Book Now Button */}
            <Link to="/book?room=deluxe" className="prem-btn-gold">
              Book Now
            </Link>

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              className="prem-mobile-btn"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open mobile menu"
            >
              <Menu size={24} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Navigation */}
      {drawerOpen && (
        <div className="prem-drawer-backdrop" onClick={() => setDrawerOpen(false)}>
          <div className="prem-drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div className="prem-drawer-head">
              <div className="prem-brand">
                <HotelLogo height={34} />
              </div>
              <button
                type="button"
                className="prem-drawer-close"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close mobile menu"
              >
                <X size={24} />
              </button>
            </div>

            <nav className="prem-drawer-nav">
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  to={link.href}
                  className={`prem-drawer-link ${isActive(link.href) ? "active" : ""}`}
                  onClick={(e) => handleNavClick(e, link)}
                >
                  {link.label}
                </Link>
              ))}
              <Link
                to={isCustomerLoggedIn ? "/my-bookings" : "/login"}
                className="prem-drawer-link"
                onClick={() => setDrawerOpen(false)}
              >
                {isCustomerLoggedIn ? "My Bookings" : "Guest Sign In"}
              </Link>
              <Link
                to="/track-booking"
                className="prem-drawer-link"
                onClick={() => setDrawerOpen(false)}
              >
                Track Booking
              </Link>
            </nav>

            <div className="prem-drawer-footer">
              <a
                href={`tel:${HOTEL.phone.replace(/\s+/g, "")}`}
                className="prem-drawer-phone"
              >
                <Phone size={16} />
                <span>{HOTEL.phone}</span>
              </a>

              <Link
                to="/book?room=deluxe"
                className="prem-btn-gold block text-center"
                onClick={() => setDrawerOpen(false)}
              >
                Book Now
              </Link>

              <div className="prem-drawer-lang">
                <Globe size={14} />
                <button
                  type="button"
                  onClick={() => setLang("en")}
                  className={lang === "en" ? "font-bold text-[#C99A43]" : ""}
                >
                  English
                </button>
                <span>·</span>
                <button
                  type="button"
                  onClick={() => setLang("hi")}
                  className={lang === "hi" ? "font-bold text-[#C99A43]" : ""}
                >
                  हिंदी
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
