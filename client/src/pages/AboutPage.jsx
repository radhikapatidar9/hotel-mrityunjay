import React from "react";
import { Link } from "react-router-dom";
import PageHero from "../components/PageHero.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";
import { HOTEL, TEMPLE_DISTANCES } from "../utils/constants.js";
import { MapPin, ArrowRight } from "lucide-react";
import {
  hotelExterior,
  deluxeBedFront,
  receptionLobby,
  mandirShrine,
  deluxeRoomTv,
  bathroomDetail,
} from "../assets";

export default function AboutPage() {
  const { t } = useLanguage();

  return (
    <>
      <PageHero
        crumb={t("nav_about")}
        title={t("about_title")}
        text="A new, thoughtfully designed hospitality landmark on the Indore Road entrance to the holy city of Ujjain."
      />

      {/* Section 1: Philosophy & Story */}
      <section className="section reveal-on-scroll">
        <div className="container split">
          <div>
            <div className="eyebrow">Our Philosophy</div>
            <h2>Hospitality rooted in devotion & modern comfort</h2>
            <p className="lead">
              Named after the sacred Mahamrityunjay mantra, Hotel Mahamrityunjay was conceived under the guidance of property owner <strong>Brajesh Sharma</strong> to serve pilgrims, devotees, and travelers seeking clean, tranquil, and dignified lodging in the spiritual capital of Madhya Pradesh.
            </p>
            <p style={{ marginTop: "16px", color: "var(--muted)" }}>
              Located right beside the majestic Mahamrityunjay Dwar in Vasant Vihar on Indore Road, our hotel avoids the noisy congestion of old bazaar lanes while placing you just 1.5 km (6 minutes) from the sacred Shree Mahakaleshwar Jyotirlinga, Harsiddhi Temple, and Ram Ghat.
            </p>

            <div className="stats" style={{ marginTop: "32px" }}>
              <div className="stat">
                <strong>22</strong>
                <span>Deluxe Rooms</span>
              </div>
              <div className="stat">
                <strong>1.5 km</strong>
                <span>to Mahakaleshwar</span>
              </div>
              <div className="stat">
                <strong>24/7</strong>
                <span>Staff Attention</span>
              </div>
            </div>
          </div>

          <div className="img-stack">
            <img src={hotelExterior} alt="Hotel Mahamrityunjay exterior at night with glowing signage" loading="lazy" style={{ objectFit: "cover" }} />
            <img src={deluxeBedFront} alt="Deluxe Room king bed with swan towel art" loading="lazy" style={{ objectFit: "cover" }} />
          </div>
        </div>
      </section>

      {/* Section 2: The Mahamrityunjay Pledge */}
      <section className="section bg-sand reveal-on-scroll">
        <div className="container">
          <div className="section-head center" style={{ textAlign: "center" }}>
            <div className="eyebrow">The Mahamrityunjay Pledge</div>
            <h2>Pure Satvik Living & Devotee Care</h2>
          </div>

          <div className="grid-3" style={{ marginTop: "32px" }}>
            <div className="card">
              <h3>Uncompromised Cleanliness</h3>
              <p className="muted" style={{ fontSize: "0.93rem" }}>
                Daily sanitized linens, sterile bathroom fixtures, and vacuumed interiors ensure that your family enters an impeccably fresh room upon arrival.
              </p>
            </div>
            <div className="card">
              <h3>Transparent Pilgrim Tariff</h3>
              <p className="muted" style={{ fontSize: "0.93rem" }}>
                Fixed upfront rates (₹3,500 + GST for our Deluxe rooms) with no festival surge exploitation. Every charge is clear, itemized, and GST-compliant.
              </p>
            </div>
            <div className="card">
              <h3>Bhasma Aarti Ease</h3>
              <p className="muted" style={{ fontSize: "0.93rem" }}>
                Our team understands the intense Bhasma Aarti schedule. We provide scheduled early wake-up calls, hot tea, and dependable taxi drops at 3:00 AM.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Property Highlights & Nearby Temples */}
      <section className="section reveal-on-scroll">
        <div className="container">
          <div className="split" style={{ alignItems: "start" }}>
            <div>
              <div className="eyebrow">Location Advantage</div>
              <h2>Minutes from Holy Ujjain Temples</h2>
              <p className="muted" style={{ fontSize: "0.95rem", lineHeight: 1.7, marginBottom: "24px" }}>
                Stay peacefully outside the crowded temple perimeter with fast, smooth connectivity to all key darshan spots, ghats, and transport hubs.
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {TEMPLE_DISTANCES.map((t, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "10px 14px",
                      background: "var(--sand)",
                      borderRadius: "6px",
                      border: "1px solid var(--line)",
                    }}
                  >
                    <span style={{ fontWeight: "600", color: "var(--walnut)" }}>{t.name}</span>
                    <span style={{ color: "var(--gold)", fontWeight: "700" }}>{t.distance} ({t.time})</span>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: "28px" }}>
                <Link to="/book?room=deluxe" className="btn btn-gold">
                  <span>Book Your Stay</span>
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>

            <div>
              <div className="eyebrow">Hotel Facilities</div>
              <h2>Thoughtful Comfort</h2>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "16px",
                  marginTop: "16px",
                }}
              >
                <div style={{ borderRadius: "8px", overflow: "hidden", border: "1px solid var(--line)" }}>
                  <img src={receptionLobby} alt="Reception Lobby and Elevator" style={{ width: "100%", height: "160px", objectFit: "cover" }} />
                  <div style={{ padding: "10px", background: "#fff" }}>
                    <strong style={{ fontSize: "0.9rem", color: "var(--walnut)" }}>24/7 Reception & Lift</strong>
                  </div>
                </div>
                <div style={{ borderRadius: "8px", overflow: "hidden", border: "1px solid var(--line)" }}>
                  <img src={mandirShrine} alt="In-house Temple Mandir" style={{ width: "100%", height: "160px", objectFit: "cover" }} />
                  <div style={{ padding: "10px", background: "#fff" }}>
                    <strong style={{ fontSize: "0.9rem", color: "var(--walnut)" }}>In-House Mandir</strong>
                  </div>
                </div>
                <div style={{ borderRadius: "8px", overflow: "hidden", border: "1px solid var(--line)" }}>
                  <img src={deluxeRoomTv} alt="Split AC and LED TV" style={{ width: "100%", height: "160px", objectFit: "cover" }} />
                  <div style={{ padding: "10px", background: "#fff" }}>
                    <strong style={{ fontSize: "0.9rem", color: "var(--walnut)" }}>Split AC & LED TV</strong>
                  </div>
                </div>
                <div style={{ borderRadius: "8px", overflow: "hidden", border: "1px solid var(--line)" }}>
                  <img src={bathroomDetail} alt="Attached Modern Bathroom" style={{ width: "100%", height: "160px", objectFit: "cover" }} />
                  <div style={{ padding: "10px", background: "#fff" }}>
                    <strong style={{ fontSize: "0.9rem", color: "var(--walnut)" }}>Rain Shower & Hot Water</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
