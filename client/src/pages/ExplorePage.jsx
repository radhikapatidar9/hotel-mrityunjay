import React from "react";
import { Link } from "react-router-dom";
import PageHero from "../components/PageHero.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";
import { HOTEL } from "../utils/constants.js";
import { MapPin, Clock, ArrowRight, Car } from "lucide-react";
import { exploreMahakal, exploreRamghat, exploreVedhshala, hotelExterior } from "../assets";

const EXPLORE_SITES = [
  {
    id: "mahakaleshwar",
    name: "Shree Mahakaleshwar Jyotirlinga",
    name_hi: "श्री महाकालेश्वर ज्योतिर्लिंग",
    distance: "1.5 km (6 mins)",
    timing: "4:00 AM – 11:00 PM (Bhasma Aarti: 4:00 AM – 6:00 AM)",
    image: exploreMahakal,
    desc: "One of the 12 sacred Jyotirlingas, where Lord Shiva presides as the eternal Master of Time (Mahakal). Witness the divine early-morning Bhasma Aarti and stroll through the majestic Mahakal Lok corridor.",
  },
  {
    id: "ramghat",
    name: "Ram Ghat & Kshipra River Aarti",
    name_hi: "राम घाट (पवित्र शिप्रा नदी आरती)",
    distance: "2.0 km (8 mins)",
    timing: "Open 24 hours · Evening Maha Aarti at 7:00 PM",
    image: exploreRamghat,
    desc: "The ancient holy bathing ghat on the banks of sacred Shipra River where Lord Rama is believed to have performed sacred rituals. The evening Shipra Deepaarti illuminates the river with devotion.",
  },
  {
    id: "vedhshala",
    name: "Vedh Shala (Jantar Mantar Observatory)",
    name_hi: "वेध शाala (जंतर मंतर वेधशाला)",
    distance: "3.5 km (10 mins)",
    timing: "7:00 AM – 7:00 PM",
    image: exploreVedhshala,
    desc: "Historic stone astronomical observatory built in 1719 by Maharaja Sawai Jai Singh II. Features precise sun dials and celestial tracking masonry instruments still functional today.",
  },
  {
    id: "harsiddhi",
    name: "Shree Harsiddhi Mata Temple",
    name_hi: "श्री हरसिद्धि माता शक्तिपीठ",
    distance: "2.2 km (8 mins)",
    timing: "5:00 AM – 10:00 PM",
    image: hotelExterior,
    desc: "One of the 51 sacred Shaktipeeths where the elbow of Goddess Sati fell. Famed for its two colossal 50-foot Deepasthambhas illuminated every evening with hundreds of oil lamps.",
  },
  {
    id: "kalbhairav",
    name: "Kaal Bhairav Temple",
    name_hi: "काल भैरव मंदिर",
    distance: "5.5 km (15 mins)",
    timing: "6:00 AM – 10:00 PM",
    image: hotelExterior,
    desc: "The sacred guardian Kshetrapal deity of Ujjain situated along the riverbank. Customary worship involves offering traditional madira to the deity following centuries-old Tantric tradition.",
  },
  {
    id: "sandipani",
    name: "Maharshi Sandipani Ashram",
    name_hi: "महर्षि सांदीपनि आश्रम",
    distance: "6.0 km (16 mins)",
    timing: "7:00 AM – 7:00 PM",
    image: hotelExterior,
    desc: "The historic Vedic Gurukul where Lord Krishna, brother Balarama, and friend Sudama studied the 64 classical arts and 14 sciences. Houses the Gomti Kund.",
  },
];

export default function ExplorePage() {
  const { t, lang } = useLanguage();

  return (
    <>
      <PageHero
        crumb={t("nav_explore")}
        title={t("explore_title")}
        text="A practical pilgrim's guide to the sacred shrines, Jyotirlinga darshan, holy ghats, and heritage of holy Avantika (Ujjain)."
      />

      <section className="section reveal-on-scroll">
        <div className="container">
          <div className="section-head center" style={{ textAlign: "center", marginBottom: "40px" }}>
            <div className="eyebrow" style={{ color: "var(--gold)" }}>Avantika Teerth</div>
            <h2>Major Sacred Shrines & Travel Times</h2>
            <p className="lead" style={{ margin: "8px auto 0", maxWidth: "600px", color: "var(--muted)" }}>
              Located right near Mahamrityunjay Dwar on Indore Road, our hotel offers peaceful lodging minutes from all sacred destinations.
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
              gap: "28px",
            }}
          >
            {EXPLORE_SITES.map((site) => (
              <div
                key={site.id}
                className="card"
                style={{
                  borderRadius: "12px",
                  overflow: "hidden",
                  padding: 0,
                  display: "flex",
                  flexDirection: "column",
                  border: "1px solid var(--line)",
                  transition: "transform 0.3s ease, box-shadow 0.3s ease",
                }}
              >
                <div style={{ position: "relative", height: "200px", overflow: "hidden" }}>
                  <img
                    src={site.image}
                    alt={site.name}
                    loading="lazy"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      transition: "transform 0.5s ease",
                    }}
                    onMouseOver={(e) => (e.currentTarget.style.transform = "scale(1.05)")}
                    onMouseOut={(e) => (e.currentTarget.style.transform = "scale(1)")}
                  />
                  <div
                    style={{
                      position: "absolute",
                      bottom: "10px",
                      left: "10px",
                      background: "rgba(31, 23, 18, 0.85)",
                      color: "var(--gold-soft)",
                      padding: "4px 10px",
                      borderRadius: "20px",
                      fontSize: "0.78rem",
                      fontWeight: 600,
                      display: "flex",
                      alignItems: "center",
                      gap: "4px",
                    }}
                  >
                    <Car size={12} color="#C99A43" />
                    <span>{site.distance}</span>
                  </div>
                </div>

                <div style={{ padding: "20px", flex: 1, display: "flex", flexDirection: "column" }}>
                  <h3 style={{ fontSize: "1.18rem", color: "var(--walnut)", marginBottom: "8px" }}>
                    {lang === "hi" ? site.name_hi : site.name}
                  </h3>

                  <p style={{ fontSize: "0.9rem", color: "var(--muted)", margin: "0 0 16px", flex: 1, lineHeight: 1.6 }}>
                    {site.desc}
                  </p>

                  <div
                    style={{
                      borderTop: "1px dashed var(--line)",
                      paddingTop: "12px",
                      fontSize: "0.82rem",
                      color: "var(--walnut)",
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                    }}
                  >
                    <Clock size={13} color="#b8873b" />
                    <span><strong>Timings:</strong> {site.timing}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div
            className="notice-card"
            style={{
              marginTop: "48px",
              background: "var(--sand)",
              padding: "28px",
              borderRadius: "10px",
              border: "1px solid var(--line)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "20px",
            }}
          >
            <div>
              <h4 style={{ margin: "0 0 6px", color: "var(--walnut)", fontSize: "1.1rem" }}>
                Need Help with Bhasma Aarti or Temple Darshan?
              </h4>
              <p style={{ margin: 0, fontSize: "0.93rem", color: "var(--muted)", maxWidth: "700px" }}>
                Our 24-hour front desk assists guests with scheduled 3:00 AM wake-up calls, reliable local taxi drops, and guidance on Mahakal Lok entry protocols.
              </p>
            </div>
            <Link to="/book?room=deluxe" className="btn btn-gold">
              <span>Book Your Stay</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
