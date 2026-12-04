import React, { useState } from "react";
import { useParams, Link } from "react-router-dom";
import PageHero from "../components/PageHero.jsx";
import { ROOMS, HOTEL } from "../utils/constants.js";
import { useLanguage } from "../context/LanguageContext.jsx";
import { Icon } from "../components/Icons.jsx";
import { DELUXE_ROOM_IMAGES } from "../assets";

export default function RoomDetailPage() {
  const { id } = useParams();
  const { t, rn, inr, lang } = useLanguage();

  const room = ROOMS.find((r) => r.id === id) || ROOMS[0];
  const [activeImg, setActiveImg] = useState(DELUXE_ROOM_IMAGES[0]);

  return (
    <>
      <PageHero
        crumb={<><Link to="/rooms">{t("nav_rooms")}</Link> / {rn(room)}</>}
        title={rn(room)}
        text={lang === "hi" ? room.desc_hi : room.desc}
      />

      <section className="section reveal-on-scroll">
        <div className="container">
          <div className="split" style={{ alignItems: "flex-start" }}>
            {/* PHOTO GALLERY */}
            <div>
              <div className="gallery-main" style={{ borderRadius: "8px", overflow: "hidden", border: "1px solid var(--border)", marginBottom: "16px" }}>
                <img
                  src={activeImg}
                  alt={room.name}
                  style={{ width: "100%", height: "420px", objectFit: "cover" }}
                />
              </div>
              <div className="gallery-thumbs" style={{ display: "flex", gap: "12px", overflowX: "auto" }}>
                {DELUXE_ROOM_IMAGES.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImg(img)}
                    style={{
                      border: activeImg === img ? "2px solid var(--gold)" : "1px solid var(--border)",
                      padding: "2px",
                      borderRadius: "6px",
                      cursor: "pointer",
                      background: "none",
                    }}
                  >
                    <img
                      src={img}
                      alt={`Thumbnail ${idx + 1}`}
                      style={{ width: "80px", height: "60px", objectFit: "cover", borderRadius: "4px" }}
                    />
                  </button>
                ))}
              </div>

              {/* AMENITIES */}
              <div style={{ marginTop: "36px" }}>
                <h3 style={{ borderBottom: "2px solid var(--gold)", paddingBottom: "8px", marginBottom: "18px" }}>
                  {t("fac_title")}
                </h3>
                <div className="grid-2">
                  {(lang === "hi" ? room.features_hi : room.features).map((feat, idx) => (
                    <div key={idx} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "8px 0" }}>
                      <span style={{ color: "var(--gold)" }}>✓</span>
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* BOOKING SIDEBAR CARD */}
            <div className="card" style={{ position: "sticky", top: "100px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "16px" }}>
                <div>
                  <span style={{ fontSize: "1.8rem", fontWeight: "bold", color: "var(--walnut)" }}>
                    {inr(room.price)}
                  </span>
                  <span className="muted" style={{ fontSize: "0.9rem" }}> / {t("night")} + GST</span>
                </div>
                <span className="tag">22 Units Total</span>
              </div>

              <div className="meta" style={{ padding: "14px 0", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)", marginBottom: "20px" }}>
                <div style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "8px" }}>
                  <Icon name="user" />
                  <span>Base: 2 Adults | Max: 3 Adults</span>
                </div>
                <div style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "8px" }}>
                  <Icon name="bed" />
                  <span>{room.bed}</span>
                </div>
                <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                  <Icon name="size" />
                  <span>{room.size}</span>
                </div>
              </div>

              <div style={{ background: "var(--sand)", padding: "14px", borderRadius: "6px", fontSize: "0.88rem", marginBottom: "20px" }}>
                <p style={{ margin: "0 0 6px" }}><strong>Extra Bed:</strong> ₹1,000 / night for 3rd adult.</p>
                <p style={{ margin: "0 0 6px" }}><strong>Check-in:</strong> 12:00 PM (Noon)</p>
                <p style={{ margin: "0" }}><strong>Check-out:</strong> {HOTEL.checkOut}</p>
              </div>

              <Link to={`/book?room=${room.id}`} className="btn btn-gold full" style={{ textAlign: "center" }}>
                {t("book_now")}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
