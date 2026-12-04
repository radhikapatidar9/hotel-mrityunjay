import React, { createContext, useContext, useState, useEffect } from "react";
import { I18N } from "../utils/i18n.js";

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try {
      return localStorage.getItem("hm_lang") || "en";
    } catch {
      return "en";
    }
  });

  const setLang = (newLang) => {
    setLangState(newLang);
    try {
      localStorage.setItem("hm_lang", newLang);
      document.documentElement.lang = newLang;
    } catch {}
  };

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const t = (key) => {
    return (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key;
  };

  const rn = (room) => {
    if (!room) return "";
    return lang === "hi" && room.name_hi ? room.name_hi : room.name;
  };

  const inr = (amount) => {
    if (amount == null || isNaN(amount)) return "₹0";
    return "₹" + Math.round(Number(amount)).toLocaleString("en-IN");
  };

  const fmtDate = (dateVal) => {
    if (!dateVal) return "";
    try {
      const d =
        typeof dateVal === "string" && dateVal.includes("-")
          ? new Date(`${dateVal}T00:00:00`)
          : new Date(dateVal);
      if (isNaN(d.getTime())) return String(dateVal);
      return d.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return String(dateVal);
    }
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, rn, inr, fmtDate }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
}
