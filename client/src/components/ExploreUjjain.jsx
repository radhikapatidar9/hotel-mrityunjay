import React from "react";
import { Link } from "react-router-dom";
import { MapPin, ArrowRight, Car } from "lucide-react";
import { EXPLORE_DESTINATIONS } from "../utils/constants";
import { EXPLORE_DESTINATION_IMAGES } from "../assets";

export default function ExploreUjjain() {
  return (
    <section className="prem-section prem-explore-section reveal-on-scroll" id="explore">
      <div className="prem-container">
        <div className="prem-explore-grid">
          {/* Left: Text and CTA */}
          <div className="prem-explore-text-wrap">
            <div className="prem-section-tag">— EXPLORE UJJAIN</div>
            <h2 className="prem-section-title">Stay Close to Mahakal</h2>
            <p className="prem-section-desc">
              A perfect location for devotees and travellers visiting Shri Mahakaleshwar Temple and other renowned places in Ujjain.
            </p>

            <div style={{ marginTop: "24px" }}>
              <Link to="/explore" className="prem-btn-outline">
                <span>Explore Location</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>

          {/* Right: 3 Destination Cards */}
          <div className="prem-explore-cards-wrap">
            {EXPLORE_DESTINATIONS.map((dest) => {
              const imageSrc = EXPLORE_DESTINATION_IMAGES[dest.id] || EXPLORE_DESTINATION_IMAGES.mahakaleshwar;
              return (
                <div key={dest.id} className="prem-dest-card">
                  <img
                    src={imageSrc}
                    alt={dest.alt || dest.title}
                    className="prem-dest-img"
                    style={{ objectFit: "cover", width: "100%", height: "100%" }}
                  />
                  <div className="prem-dest-overlay" />
                  <div className="prem-dest-info">
                    <div className="prem-dest-title">
                      <MapPin size={13} color="#C99A43" className="flex-shrink-0" />
                      <span>{dest.title}</span>
                    </div>
                    <div className="prem-dest-dist">
                      <Car size={12} color="#EFE3D0" className="flex-shrink-0" />
                      <span>{dest.distance}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
