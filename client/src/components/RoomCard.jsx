import React from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext.jsx";
import { Icon } from "./Icons.jsx";
import { deluxeBedFront } from "../assets";

export default function RoomCard({ room, image = deluxeBedFront }) {
  const { t, rn, inr } = useLanguage();

  return (
    <article className="room-card fade-in">
      <Link to={`/rooms/${room.id}`} className="img">
        <img
          src={image}
          alt={room.name}
          loading="lazy"
          style={{ objectFit: "cover", width: "100%", height: "220px" }}
        />
        <span className="tag">Best Seller</span>
      </Link>

      <div className="body">
        <h3>{rn(room)}</h3>
        <div className="meta">
          <span>
            <Icon name="size" />
            {room.size}
          </span>
          <span>
            <Icon name="user" />
            {room.occupancy}
          </span>
          <span>
            <Icon name="bed" />
            {room.bed}
          </span>
        </div>

        <p className="muted" style={{ fontSize: ".93rem" }}>
          {room.desc}
        </p>

        <div className="price-row" style={{ alignItems: "center", gap: "10px" }}>
          <div className="price">
            {inr(room.price)}
            <small>{t("per_night")} + GST</small>
          </div>
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <Link to={`/rooms/${room.id}`} className="link-arrow" style={{ fontSize: "0.78rem" }}>
              {t("view_details")}
            </Link>
            <Link to={`/book?room=${room.id}`} className="btn btn-gold btn-sm" style={{ padding: "8px 14px", fontSize: "0.78rem" }}>
              Book Now
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
