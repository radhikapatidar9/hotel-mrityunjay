import React from "react";
import {
  Wifi,
  Snowflake,
  Tv,
  Bed,
  Utensils,
  Car,
  ArrowUpDown,
} from "lucide-react";

export default function AmenitiesSection() {
  const items = [
    {
      id: "wifi",
      title: "High-Speed",
      subtitle: "Wi-Fi",
      icon: Wifi,
    },
    {
      id: "ac",
      title: "Air",
      subtitle: "Conditioning",
      icon: Snowflake,
    },
    {
      id: "tv",
      title: "Television",
      subtitle: "",
      icon: Tv,
    },
    {
      id: "bed",
      title: "Extra Bed",
      subtitle: "(₹1,000)",
      icon: Bed,
    },
    {
      id: "service",
      title: "Room",
      subtitle: "Service",
      icon: Utensils,
    },
    {
      id: "parking",
      title: "Parking",
      subtitle: "Facility",
      icon: Car,
    },
    {
      id: "elevator",
      title: "Elevator",
      subtitle: "Access",
      icon: ArrowUpDown,
    },
  ];

  return (
    <section className="prem-section prem-amenities-section reveal-on-scroll" id="amenities">
      <div className="prem-container">
        {/* Centered Section Header */}
        <div className="prem-section-header-center">
          <div className="prem-section-tag">— AMENITIES</div>
          <h2 className="prem-section-title">Facilities for a Comfortable Stay</h2>
        </div>

        {/* 7 Icon Cards Grid */}
        <div className="prem-amenities-grid">
          {items.map((item) => {
            const IconComp = item.icon;
            return (
              <div key={item.id} className="prem-amenity-card">
                <div className="prem-amenity-icon-wrap">
                  <IconComp size={24} className="prem-amenity-icon" />
                </div>
                <div className="prem-amenity-title">
                  {item.title}
                  {item.subtitle && <br />}
                  {item.subtitle}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
