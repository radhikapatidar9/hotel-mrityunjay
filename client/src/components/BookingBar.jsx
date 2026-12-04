import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext.jsx";

export default function BookingBar({ extraClass = "" }) {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const getIsoDate = (d) => {
    const offset = d.getTimezoneOffset() * 60000;
    return new Date(d.getTime() - offset).toISOString().slice(0, 10);
  };

  const addDays = (dateStr, days) => {
    const d = new Date(`${dateStr}T00:00:00`);
    d.setDate(d.getDate() + days);
    return getIsoDate(d);
  };

  const today = getIsoDate(new Date());
  const tomorrow = addDays(today, 1);

  const [ci, setCi] = useState(today);
  const [co, setCo] = useState(tomorrow);
  const [ad, setAd] = useState("2");
  const [ch, setCh] = useState("0");

  const handleCiChange = (e) => {
    const newCi = e.target.value;
    setCi(newCi);
    const nextDay = addDays(newCi, 1);
    if (co <= newCi) {
      setCo(nextDay);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    navigate(`/book?ci=${ci}&co=${co}&ad=${ad}&ch=${ch}&room=deluxe`);
  };

  return (
    <form className={`booking-bar ${extraClass}`} onSubmit={handleSubmit}>
      <div className="field">
        <label>{t("check_in")}</label>
        <input
          type="date"
          name="ci"
          value={ci}
          min={today}
          onChange={handleCiChange}
          required
        />
      </div>

      <div className="field">
        <label>{t("check_out")}</label>
        <input
          type="date"
          name="co"
          value={co}
          min={addDays(ci, 1)}
          onChange={(e) => setCo(e.target.value)}
          required
        />
      </div>

      <div className="field">
        <label>{t("adults")}</label>
        <select
          name="ad"
          value={ad}
          onChange={(e) => setAd(e.target.value)}
        >
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <label>{t("children")}</label>
        <select
          name="ch"
          value={ch}
          onChange={(e) => setCh(e.target.value)}
        >
          {[0, 1, 2, 3].map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </div>

      <button type="submit" className="btn btn-gold">
        {t("check_avail")}
      </button>
    </form>
  );
}
