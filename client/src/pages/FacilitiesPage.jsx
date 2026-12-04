import React from "react";
import PageHero from "../components/PageHero.jsx";
import { Icon } from "../components/Icons.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";
import { HOTEL } from "../utils/constants.js";
import { receptionLobby, mandirShrine } from "../assets";

const FACILITIES_DATA = [
  { icon: "ac", title: "Air Conditioned Deluxe Rooms", title_hi: "वातानुकूलित डीलक्स कमरे", text: "Quiet individual climate control in all 22 rooms for complete relaxation after your spiritual journey." },
  { icon: "wifi", title: "Free High-speed Wi-Fi", title_hi: "मुफ्त हाई-स्पीड वाई-फ़ाई", text: "Seamless internet connectivity throughout rooms, corridors, and reception." },
  { icon: "desk", title: "24/7 Front Desk & Helpdesk", title_hi: "24 घंटे रिसेप्शन व सहायता", text: "Round-the-clock reception to assist with late check-ins, early Bhasma Aarti wake-ups, and cabs." },
  { icon: "bath", title: "24-Hour Hot Water", title_hi: "24 घंटे गर्म पानी", text: "Dedicated water heaters in every ensuite bathroom ensuring hot water whenever you return." },
  { icon: "temple", title: "Mahakal Darshan Support", title_hi: "महाकाल दर्शन मार्गदर्शन", text: "Authentic local advice on VIP protocol, Sheegra Darshan, bhasma aarti tokens, and temple timings." },
  { icon: "train", title: "Cabs & Station Transfers", title_hi: "टैक्सी व स्टेशन पिकअप", text: "Direct reliable transfers arranged to Ujjain Junction (3.5 km) and Devi Ahilya Bai Airport, Indore." },
  { icon: "tea", title: "Pure Vegetarian Dining", title_hi: "शुद्ध शाकाहारी भोजन", text: "Hygienic, satvik vegetarian breakfast, tea, and room dining prepared fresh." },
  { icon: "power", title: "100% Power Generator Backup", title_hi: "पावर बैकअप सुविधा", text: "Uninterrupted lighting, fan, and charging during all times of the day." },
];

export default function FacilitiesPage() {
  const { t, lang } = useLanguage();

  return (
    <>
      <PageHero
        crumb={t("nav_facilities")}
        title={t("facilities_title")}
        text="Everything you need for a restful stay in the holy city of Ujjain — from round-the-clock front desk care to temple assistance."
      />

      <section className="section">
        <div className="container">
          <div className="grid-4">
            {FACILITIES_DATA.map((f, idx) => (
              <div key={idx} className="facility">
                <div className="ico">
                  <Icon name={f.icon} />
                </div>
                <h4>{lang === "hi" ? f.title_hi : f.title}</h4>
                <p>{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-sand">
        <div className="container split">
          <div className="img-stack">
            <img src={receptionLobby} alt="Hotel Mahamrityunjay Reception Lobby with Elevator" loading="lazy" style={{ objectFit: "cover" }} />
            <img src={mandirShrine} alt="Hotel Mahamrityunjay In-House Ganesha Temple Mandir" loading="lazy" style={{ objectFit: "cover" }} />
          </div>

          <div>
            <div className="eyebrow">Pilgrim Hospitality</div>
            <h2>Peaceful sanctuary near Mahamrityunjay Dwar</h2>
            <p className="lead">
              Visiting the city of Mahakal is a sacred experience. Our hotel is specifically designed to provide devotees a peaceful, spotless, and family-friendly home away from home.
            </p>
            <div className="notice-card" style={{ background: "#ffffff", padding: "18px", borderRadius: "8px", border: "1px solid var(--border)", marginTop: "20px" }}>
              <p style={{ margin: "0 0 6px" }}><strong>Address:</strong> {HOTEL.address}</p>
              <p style={{ margin: "0 0 6px" }}><strong>Check-in:</strong> {HOTEL.checkIn}</p>
              <p style={{ margin: "0" }}><strong>Check-out:</strong> {HOTEL.checkOut}</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
