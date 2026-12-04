import React, { useState, useEffect, useCallback, useRef } from "react";
import { Bed, MapPin, Sparkles, ChevronLeft, ChevronRight, Bath } from "lucide-react";
import {
  deluxeBedFront,
  deluxeRoomWide,
  deluxeRoomSide,
  deluxeRoomAlt,
  deluxeBedDetail,
  deluxeRoomTv,
  bathroomDetail,
  receptionLobby,
  mandirShrine,
} from "../assets";

// Curated collection of all available genuine hotel bedroom & washroom photographs
const ROOM_SLIDES = [
  {
    id: "bed-front",
    src: deluxeBedFront,
    alt: "Deluxe Room Master King Bed with Welcome Swan Towel Art",
    title: "Deluxe King Bedroom",
    tag: "Master Bed",
    type: "bedroom",
  },
  {
    id: "room-wide",
    src: deluxeRoomWide,
    alt: "Deluxe Room Wide Angle Perspective with Ambient Recessed Lighting",
    title: "Spacious Deluxe Layout",
    tag: "Wide View",
    type: "bedroom",
  },
  {
    id: "room-side",
    src: deluxeRoomSide,
    alt: "Deluxe Room Side View with Wall-Mounted TV and Split AC",
    title: "Air Conditioned Comfort",
    tag: "Split AC & TV",
    type: "bedroom",
  },
  {
    id: "room-wardrobe",
    src: deluxeRoomAlt,
    alt: "Deluxe Room Solid Wood Open Wardrobe and Luggage Bench",
    title: "Wardrobe & Luggage Bench",
    tag: "Wardrobe",
    type: "bedroom",
  },
  {
    id: "bed-detail",
    src: deluxeBedDetail,
    alt: "Deluxe Bed Comfort Detail with Teal Accents and Pristine Linen",
    title: "Plush Bedding & Linens",
    tag: "Bed Detail",
    type: "bedroom",
  },
  {
    id: "room-tv",
    src: deluxeRoomTv,
    alt: "Deluxe Room Entertainment Console and Window View",
    title: "Window View & Entertainment",
    tag: "Room Interior",
    type: "bedroom",
  },
  {
    id: "washroom",
    src: bathroomDetail,
    alt: "Attached Modern Deluxe Bathroom with Rain Shower and Vanity",
    title: "Attached Private Bathroom",
    tag: "Washroom",
    type: "washroom",
  },
];

export default function AboutSection() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const touchStartX = useRef(null);
  const totalSlides = ROOM_SLIDES.length;

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev === 0 ? totalSlides - 1 : prev - 1));
  }, [totalSlides]);

  const goToSlide = (idx) => {
    setCurrentSlide(idx);
  };

  // Automatic slide rotation every 3.5 seconds; pauses on user hover
  useEffect(() => {
    if (isHovered) return;
    const interval = setInterval(() => {
      nextSlide();
    }, 3500);

    return () => clearInterval(interval);
  }, [isHovered, nextSlide]);

  // Touch swipe support for mobile devices
  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX.current - touchEndX;

    if (Math.abs(diff) > 40) {
      if (diff > 0) {
        nextSlide();
      } else {
        prevSlide();
      }
    }
    touchStartX.current = null;
  };

  const active = ROOM_SLIDES[currentSlide];

  return (
    <section className="prem-section prem-about-section reveal-on-scroll" id="about">
      <div className="prem-container">
        <div className="prem-about-grid">
          {/* Left: Automatic Bedroom & Washroom Image Carousel */}
          <div
            className="prem-about-slider"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            role="region"
            aria-roledescription="carousel"
            aria-label="Hotel Mahamrityunjay Deluxe Room and Washroom Gallery"
          >
            {/* Slide Track */}
            <div className="prem-about-slides-track">
              {ROOM_SLIDES.map((slide, idx) => (
                <div
                  key={slide.id}
                  className={`prem-about-slide ${idx === currentSlide ? "active" : ""}`}
                  aria-hidden={idx !== currentSlide}
                >
                  <img
                    src={slide.src}
                    alt={slide.alt}
                    className="prem-about-slide-img"
                    loading={idx === 0 ? "eager" : "lazy"}
                  />
                  <div className="prem-about-slide-overlay" />
                </div>
              ))}
            </div>

            {/* Category Pill / Tag */}
            <div className="prem-about-slide-badge">
              {active.type === "washroom" ? (
                <Bath size={13} color="#C99A43" />
              ) : (
                <Bed size={13} color="#C99A43" />
              )}
              <span>{active.tag}</span>
            </div>

            {/* Slide Counter */}
            <div className="prem-about-slide-counter">
              <span>{currentSlide + 1} / {totalSlides}</span>
            </div>

            {/* Bottom Caption */}
            <div className="prem-about-slide-caption">
              {active.title}
            </div>

            {/* Navigation Arrows */}
            <button
              type="button"
              className="prem-about-slider-arrow prev"
              onClick={prevSlide}
              aria-label="Previous room photo"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              className="prem-about-slider-arrow next"
              onClick={nextSlide}
              aria-label="Next room photo"
            >
              <ChevronRight size={20} />
            </button>

            {/* Pagination Dots */}
            <div className="prem-about-slider-dots" role="tablist" aria-label="Room photos navigation">
              {ROOM_SLIDES.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === currentSlide}
                  aria-label={`Go to slide ${idx + 1}: ${slide.title}`}
                  className={`prem-about-slider-dot ${idx === currentSlide ? "active" : ""}`}
                  onClick={() => goToSlide(idx)}
                />
              ))}
            </div>
          </div>

          {/* Right: Text and Key Badges */}
          <div className="prem-about-text-wrap">
            <div className="prem-section-tag">— ABOUT US</div>
            <h2 className="prem-section-title">Your Stay, Our Hospitality</h2>
            <p className="prem-section-desc">
              Hotel Mahamrityunjay offers a comfortable and convenient stay in the spiritual city of Ujjain.
              With modern amenities, well-appointed rooms and warm hospitality, we ensure a peaceful and
              memorable experience for every guest.
            </p>

            {/* 3 Metric / Feature Badges in Row */}
            <div className="prem-badges-row">
              {/* Badge 1: 22 Deluxe Rooms */}
              <div className="prem-badge-card">
                <div className="prem-badge-icon">
                  <Bed size={22} color="#C99A43" />
                </div>
                <div className="prem-badge-val">22</div>
                <div className="prem-badge-lbl">Deluxe Rooms</div>
              </div>

              {/* Badge 2: Prime Location */}
              <div className="prem-badge-card">
                <div className="prem-badge-icon">
                  <MapPin size={22} color="#C99A43" />
                </div>
                <div className="prem-badge-val">Prime</div>
                <div className="prem-badge-lbl">Location</div>
              </div>

              {/* Badge 3: Comfortable & Clean Stay */}
              <div className="prem-badge-card">
                <div className="prem-badge-icon">
                  <Sparkles size={22} color="#C99A43" />
                </div>
                <div className="prem-badge-val">Comfortable</div>
                <div className="prem-badge-lbl">&amp; Clean Stay</div>
              </div>
            </div>

            {/* Property Highlights: Reception Lobby & Temple Mandir */}
            <div className="prem-about-companions">
              <div className="prem-about-companion-card">
                <img
                  src={receptionLobby}
                  alt="Hotel Mahamrityunjay Reception Lobby and Elevator"
                  className="prem-companion-thumb"
                  loading="lazy"
                  style={{ objectFit: "cover" }}
                />
                <div className="prem-companion-info">
                  <div className="prem-companion-title">Reception &amp; Lift</div>
                  <div className="prem-companion-desc">24/7 Front desk with elevator to all deluxe floors</div>
                </div>
              </div>

              <div className="prem-about-companion-card">
                <img
                  src={mandirShrine}
                  alt="Hotel Mahamrityunjay In-House Ganesha Temple Mandir"
                  className="prem-companion-thumb"
                  loading="lazy"
                  style={{ objectFit: "cover" }}
                />
                <div className="prem-companion-info">
                  <div className="prem-companion-title">Spiritual Mandir</div>
                  <div className="prem-companion-desc">Sacred darshan &amp; peace at our in-house shrine</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
