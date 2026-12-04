import React from "react";
import { Link } from "react-router-dom";
import PageHero from "../components/PageHero.jsx";
import RoomCard from "../components/RoomCard.jsx";
import { ROOMS } from "../utils/constants.js";
import { useLanguage } from "../context/LanguageContext.jsx";

export default function RoomsPage() {
  const { t } = useLanguage();

  return (
    <>
      <PageHero
        crumb={t("nav_rooms")}
        title={t("rooms_title")}
        text="Hotel Mahamrityunjay features 22 well-appointed air-conditioned Deluxe rooms, crafted for pilgrimage tranquility, family comfort, and seamless temple visits in Ujjain."
      />

      <section className="section reveal-on-scroll">
        <div className="container">
          <div className="grid-3">
            {ROOMS.map((room) => (
              <RoomCard key={room.id} room={room} />
            ))}
          </div>

          <div className="notice-card" style={{ marginTop: "40px", background: "var(--sand)", padding: "24px", borderRadius: "8px", border: "1px solid var(--border)" }}>
            <h4 style={{ margin: "0 0 8px", color: "var(--walnut)" }}>Hotel Reservation Guidelines & Capacity</h4>
            <ul style={{ margin: "0", paddingLeft: "20px", fontSize: "0.95rem", color: "var(--muted)" }}>
              <li><strong>Total Inventory:</strong> 22 Deluxe air-conditioned rooms.</li>
              <li><strong>Room Tariff:</strong> ₹3,500 per room night + GST (applicable taxes as per government rules).</li>
              <li><strong>Extra Bed:</strong> Available upon request at ₹1,000 per night for an additional adult.</li>
              <li><strong>Check-in:</strong> 12:00 PM (Noon). Early check-in subject to room availability.</li>
              <li><strong>Check-out:</strong> Pending Owner Confirmation.</li>
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
