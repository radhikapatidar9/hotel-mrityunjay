import React from "react";
import { Link } from "react-router-dom";
import { ROOMS } from "../utils/constants.js";
import { useLanguage } from "../context/LanguageContext.jsx";

export default function MobileBookBar() {
  const { t, inr } = useLanguage();
  const minPrice = Math.min(...ROOMS.map((r) => r.price));

  return (
    <div className="mobile-book" id="mobileBook">
      <span>
        From <b>{inr(minPrice)}</b> / {t("night")}
      </span>
      <Link to="/book?room=deluxe" className="btn btn-gold btn-sm">
        {t("book_now")}
      </Link>
    </div>
  );
}
