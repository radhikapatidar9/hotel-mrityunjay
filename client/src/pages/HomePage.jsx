import React from "react";
import { Link } from "react-router-dom";
import {
  MapPin,
  Shield,
  Clock,
  Sparkles,
  ArrowRight,
  Phone,
  CheckCircle,
  Building,
  CreditCard,
  Heart,
  Navigation,
} from "lucide-react";
import HeroSection from "../components/HeroSection";
import BookingSearch from "../components/BookingSearch";
import AboutSection from "../components/AboutSection";

import AmenitiesSection from "../components/AmenitiesSection";
import ExploreUjjain from "../components/ExploreUjjain";
import { HOTEL, TEMPLE_DISTANCES } from "../utils/constants";
import { HOTEL_GALLERY } from "../assets";

const WHY_CHOOSE_US = [
  {
    icon: MapPin,
    title: "Prime Spiritual Location",
    desc: "Located near Mahamrityunjay Dwar on Indore Road, just 1.5 km (6 mins) from Shri Mahakaleshwar Jyotirlinga.",
  },
  {
    icon: Shield,
    title: "Satvik & Peaceful Ambience",
    desc: "Dedicated to pilgrims and families with strict non-alcohol, non-smoking Satvik environment and in-house mandir.",
  },
  {
    icon: Building,
    title: "22 Modern Deluxe Rooms",
    desc: "Thoughtfully designed rooms with split AC, attached bath, 24/7 hot water, high-speed Wi-Fi, and elevator access.",
  },
  {
    icon: Clock,
    title: "24/7 Front Desk & Darshan Support",
    desc: "Around-the-clock staff assistance for early morning Bhasma Aarti wake-up calls, taxi drops, and temple guidance.",
  },
  {
    icon: CreditCard,
    title: "Transparent & Direct Tariff",
    desc: "Fixed upfront tariff of ₹3,500 + GST with zero surge manipulation. Immediate booking confirmation via Razorpay.",
  },
  {
    icon: Heart,
    title: "Genuine Devotee Care",
    desc: "Under the personal supervision of owner Brajesh Sharma, ensuring hygienic rooms and hospitable service.",
  },
];

export default function HomePage() {
  return (
    <div className="prem-homepage">
      {/* 1. Hero Section with Cinematic Hotel Exterior */}
      <HeroSection />

      {/* 2. Floating Booking Search Panel */}
      <BookingSearch />

      {/* 3. About Us with Deluxe Room Interior & Badges */}
      <AboutSection />

      

      {/* 5. Verified Amenities & Facilities Grid */}
      <AmenitiesSection />

      {/* 6. Why Choose Us Section */}
      <section className="prem-section bg-sand reveal-on-scroll" style={{ padding: "80px 0" }}>
        <div className="container">
          <div className="section-head center" style={{ textAlign: "center", marginBottom: "48px" }}>
            <div className="eyebrow" style={{ color: "var(--gold)" }}>— WHY CHOOSE US —</div>
            <h2 style={{ fontSize: "clamp(2rem, 3.5vw, 2.8rem)", color: "var(--walnut)", margin: "8px 0" }}>
              Thoughtful Hospitality for Pilgrims & Families
            </h2>
            <p className="lead" style={{ maxWidth: "600px", margin: "0 auto", color: "var(--muted)" }}>
              Experience the tranquility of Ujjain with modern comfort, devotional serenity, and dependable service.
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
              gap: "24px",
            }}
          >
            {WHY_CHOOSE_US.map((item, idx) => {
              const IconComp = item.icon;
              return (
                <div
                  key={idx}
                  className="card"
                  style={{
                    background: "#ffffff",
                    padding: "32px 24px",
                    borderRadius: "10px",
                    border: "1px solid var(--line)",
                    transition: "transform 0.3s ease, box-shadow 0.3s ease",
                  }}
                >
                  <div
                    style={{
                      width: "48px",
                      height: "48px",
                      borderRadius: "10px",
                      background: "rgba(184, 135, 59, 0.12)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      marginBottom: "18px",
                    }}
                  >
                    <IconComp size={24} color="#b8873b" />
                  </div>
                  <h3 style={{ fontSize: "1.25rem", color: "var(--walnut)", marginBottom: "10px" }}>
                    {item.title}
                  </h3>
                  <p style={{ fontSize: "0.93rem", color: "var(--muted)", margin: 0, lineHeight: 1.6 }}>
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. Beautiful Photo Gallery Section */}
      <section className="prem-section reveal-on-scroll" id="glimpse" style={{ padding: "80px 0" }}>
        <span id="gallery" style={{ display: "block", position: "relative", top: "-88px", visibility: "hidden" }} />
        <div className="container">
          <div className="section-head center" style={{ textAlign: "center", marginBottom: "48px" }}>
            <div className="eyebrow" style={{ color: "var(--gold)" }}>— PROPERTY GALLERY —</div>
            <h2 style={{ fontSize: "clamp(2rem, 3.5vw, 2.8rem)", color: "var(--walnut)", margin: "8px 0" }}>
              Glimpses of Hotel Mahamrityunjay
            </h2>
            <p className="lead" style={{ maxWidth: "600px", margin: "0 auto", color: "var(--muted)" }}>
              Take a visual tour through our rooms, modern amenities, sacred in-house shrine, and welcoming reception.
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(270px, 1fr))",
              gap: "20px",
            }}
          >
            {HOTEL_GALLERY.map((img, idx) => (
              <div
                key={idx}
                style={{
                  position: "relative",
                  borderRadius: "10px",
                  overflow: "hidden",
                  boxShadow: "0 4px 14px rgba(0,0,0,0.08)",
                  aspectRatio: "4/3",
                  group: "true",
                }}
              >
                <img
                  src={img.src}
                  alt={img.title}
                  loading="lazy"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    transition: "transform 0.5s ease",
                  }}
                  onMouseOver={(e) => (e.currentTarget.style.transform = "scale(1.06)")}
                  onMouseOut={(e) => (e.currentTarget.style.transform = "scale(1)")}
                />
                <div
                  style={{
                    position: "absolute",
                    bottom: 0,
                    left: 0,
                    right: 0,
                    padding: "16px",
                    background: "linear-gradient(to top, rgba(31, 23, 18, 0.9) 0%, transparent 100%)",
                    color: "#fff",
                  }}
                >
                  <h4 style={{ margin: "0 0 4px", fontSize: "1rem", color: "#fff" }}>{img.title}</h4>
                  <p style={{ margin: 0, fontSize: "0.8rem", color: "var(--gold-soft)", opacity: 0.9 }}>
                    {img.caption}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Location & Directions Section */}
      <section className="prem-section bg-sand reveal-on-scroll" style={{ padding: "80px 0" }}>
        <div className="container">
          <div className="section-head center" style={{ textAlign: "center", marginBottom: "48px" }}>
            <div className="eyebrow" style={{ color: "var(--gold)" }}>— LOCATION &amp; ACCESS —</div>
            <h2 style={{ fontSize: "clamp(2rem, 3.5vw, 2.8rem)", color: "var(--walnut)", margin: "8px 0" }}>
              In the Heart of Holy Ujjain
            </h2>
            <p className="lead" style={{ maxWidth: "600px", margin: "0 auto", color: "var(--muted)" }}>
              Conveniently located on Indore Road near Mahamrityunjay Dwar with easy vehicular access and ample parking.
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
              gap: "32px",
              alignItems: "start",
            }}
          >
            {/* Map Embed */}
            <div
              style={{
                borderRadius: "12px",
                overflow: "hidden",
                boxShadow: "0 8px 30px rgba(0,0,0,0.1)",
                border: "1px solid var(--line)",
                height: "380px",
              }}
            >
              <iframe
                title="Hotel Mahamrityunjay Map"
                src={HOTEL.mapEmbed}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

            {/* Distances & Address Details */}
            <div className="card" style={{ padding: "28px", background: "#fff", borderRadius: "12px" }}>
              <div style={{ display: "flex", gap: "10px", alignItems: "flex-start", marginBottom: "20px" }}>
                <MapPin size={22} color="#b8873b" style={{ flexShrink: 0, marginTop: "2px" }} />
                <div>
                  <h4 style={{ margin: "0 0 4px", color: "var(--walnut)" }}>Hotel Address</h4>
                  <p style={{ margin: "0 0 6px", fontSize: "0.93rem", color: "var(--muted)" }}>
                    {HOTEL.address}
                  </p>
                  <span style={{ fontSize: "0.85rem", color: "var(--gold)", fontWeight: "600" }}>
                    Plus Code: {HOTEL.plusCode}
                  </span>
                </div>
              </div>

              <h4 style={{ fontSize: "1.05rem", color: "var(--walnut)", margin: "20px 0 12px", borderTop: "1px solid var(--line)", paddingTop: "16px" }}>
                Proximity to Sacred Sites
              </h4>

              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {TEMPLE_DISTANCES.slice(0, 5).map((d, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "8px 0",
                      borderBottom: "1px dashed var(--line)",
                      fontSize: "0.92rem",
                    }}
                  >
                    <span style={{ color: "var(--ink)", fontWeight: "500" }}>{d.name}</span>
                    <span style={{ color: "var(--gold)", fontWeight: "600" }}>
                      {d.distance} ({d.time})
                    </span>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: "24px" }}>
                <a
                  href={HOTEL.mapLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-dark btn-block"
                  style={{ width: "100%", textAlign: "center" }}
                >
                  <Navigation size={16} style={{ marginRight: "8px" }} />
                  Get Google Maps Directions
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Explore Ujjain Destination Cards */}
      <ExploreUjjain />

      {/* 10. Guest Testimonials Section (Verified Notice) */}
      <section className="prem-section reveal-on-scroll" style={{ padding: "80px 0" }}>
        <div className="container">
          <div className="section-head center" style={{ textAlign: "center", marginBottom: "40px" }}>
            <div className="eyebrow" style={{ color: "var(--gold)" }}>— GUEST EXPERIENCES —</div>
            <h2 style={{ fontSize: "clamp(2rem, 3.5vw, 2.8rem)", color: "var(--walnut)", margin: "8px 0" }}>
              Voices of Devotion &amp; Trust
            </h2>
            <p className="lead" style={{ maxWidth: "600px", margin: "0 auto", color: "var(--muted)" }}>
              Authentic guest feedback from pilgrims and travelers visiting Shri Mahakaleshwar.
            </p>
          </div>

          <div
            style={{
              background: "var(--sand)",
              border: "1px solid var(--line)",
              borderRadius: "12px",
              padding: "40px 24px",
              textAlign: "center",
              maxWidth: "750px",
              margin: "0 auto",
            }}
          >
            <Sparkles size={32} color="#b8873b" style={{ margin: "0 auto 16px" }} />
            <h3 style={{ fontSize: "1.4rem", color: "var(--walnut)", marginBottom: "8px" }}>
              Verified Guest Reviews Program
            </h3>
            <p style={{ color: "var(--muted)", fontSize: "0.95rem", lineHeight: 1.7, margin: "0 0 20px" }}>
              In accordance with our commitment to transparency, Hotel Mahamrityunjay only displays verified reviews from confirmed guests who have completed their stay. Guest reviews are currently being compiled following the launch of our digital reservation system.
            </p>
            <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "#fff", padding: "8px 18px", borderRadius: "30px", border: "1px solid var(--line)" }}>
              <CheckCircle size={16} color="#2f7d4f" />
              <span style={{ fontSize: "0.88rem", fontWeight: "600", color: "var(--walnut)" }}>
                100% Genuine Stays Only · No Artificial Reviews
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 11. Booking CTA Banner */}
      <section
        className="reveal-on-scroll"
        style={{
          background: "linear-gradient(135deg, #1f1712 0%, #2c2119 50%, #1f1712 100%)",
          color: "#fff",
          padding: "90px 0",
          textAlign: "center",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div className="container" style={{ position: "relative", zIndex: 1 }}>
          <div className="eyebrow" style={{ color: "var(--gold-soft)", justifyContent: "center" }}>
            — JAI SHRI MAHAKAL —
          </div>
          <h2 style={{ fontSize: "clamp(2.2rem, 4vw, 3.2rem)", color: "#fff", margin: "14px 0" }}>
            Ready to Experience Sacred Ujjain?
          </h2>
          <p
            style={{
              color: "var(--gold-soft)",
              fontSize: "1.1rem",
              maxWidth: "600px",
              margin: "0 auto 36px",
              lineHeight: 1.7,
            }}
          >
            Reserve your Deluxe Room at Hotel Mahamrityunjay now. Guaranteed availability, instant digital receipt, and Satvik pilgrimage hospitality.
          </p>

          <div style={{ display: "flex", gap: "16px", justifyContent: "center", flexWrap: "wrap" }}>
            <Link to="/book?room=deluxe" className="btn btn-gold" style={{ padding: "16px 36px", fontSize: "0.9rem" }}>
              <span>Book Your Deluxe Room (₹3,500 + GST)</span>
              <ArrowRight size={18} />
            </Link>
            <Link
              to="/contact"
              className="btn btn-outline"
              style={{
                padding: "16px 30px",
                borderColor: "rgba(255,255,255,0.4)",
                color: "#fff",
              }}
            >
              <span>Contact Front Desk</span>
            </Link>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: "28px",
              marginTop: "36px",
              fontSize: "0.85rem",
              color: "rgba(239, 224, 192, 0.7)",
              flexWrap: "wrap",
            }}
          >
            <span>✓ 22 Deluxe AC Rooms</span>
            <span>✓ 1.5 km from Mahakaleshwar</span>
            <span>✓ Instant Confirmation</span>
            <span>✓ 24/7 Reception Desk</span>
          </div>
        </div>
      </section>
    </div>
  );
}
