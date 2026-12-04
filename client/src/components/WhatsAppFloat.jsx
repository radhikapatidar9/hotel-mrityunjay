import React from "react";
import { HOTEL } from "../utils/constants.js";
import { Icon } from "./Icons.jsx";

export default function WhatsAppFloat() {
  const waUrl = `https://wa.me/${HOTEL.whatsapp}?text=${encodeURIComponent(
    "Jai Shri Mahakal. Hello, I would like to enquire about room availability at Hotel Mahamrityunjay, Ujjain."
  )}`;

  return (
    <a
      className="wa-float"
      id="waFloat"
      href={waUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Hotel on WhatsApp"
    >
      <Icon name="wa" />
    </a>
  );
}
