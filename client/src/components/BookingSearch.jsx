import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Calendar, User, Bed, ArrowRight } from "lucide-react";

export default function BookingSearch() {
  const navigate = useNavigate();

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

  const [checkIn, setCheckIn] = useState(today);
  const [checkOut, setCheckOut] = useState(tomorrow);
  const [adults, setAdults] = useState("2");
  const [rooms, setRooms] = useState("1");

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/book?ci=${checkIn}&co=${checkOut}&ad=${adults}&rooms=${rooms}&room=deluxe`);
  };

  return (
    <div className="prem-search-wrapper" id="booking-search">
      <div className="prem-container">
        <form className="prem-search-card" onSubmit={handleSearch}>
          {/* Check-In */}
          <div className="prem-search-field">
            <span className="prem-field-label">Check-in</span>
            <div className="prem-field-input-wrap">
              <Calendar size={16} className="prem-field-icon" />
              <input
                type="date"
                min={today}
                value={checkIn}
                onChange={(e) => {
                  const newCi = e.target.value;
                  setCheckIn(newCi);
                  if (checkOut <= newCi) {
                    setCheckOut(addDays(newCi, 1));
                  }
                }}
                className="prem-field-input"
                required
              />
            </div>
          </div>

          <div className="prem-search-divider" />

          {/* Check-Out */}
          <div className="prem-search-field">
            <span className="prem-field-label">Check-out</span>
            <div className="prem-field-input-wrap">
              <Calendar size={16} className="prem-field-icon" />
              <input
                type="date"
                min={addDays(checkIn, 1)}
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                className="prem-field-input"
                required
              />
            </div>
          </div>

          <div className="prem-search-divider" />

          {/* Guests */}
          <div className="prem-search-field">
            <span className="prem-field-label">Guests</span>
            <div className="prem-field-input-wrap">
              <User size={16} className="prem-field-icon" />
              <select
                value={adults}
                onChange={(e) => setAdults(e.target.value)}
                className="prem-field-select"
              >
                <option value="1">1 Adult</option>
                <option value="2">2 Adults</option>
                <option value="3">3 Adults</option>
                <option value="4">4 Adults</option>
              </select>
            </div>
          </div>

          <div className="prem-search-divider" />

          {/* Rooms */}
          <div className="prem-search-field">
            <span className="prem-field-label">Rooms</span>
            <div className="prem-field-input-wrap">
              <Bed size={16} className="prem-field-icon" />
              <select
                value={rooms}
                onChange={(e) => setRooms(e.target.value)}
                className="prem-field-select"
              >
                <option value="1">1 Room</option>
                <option value="2">2 Rooms</option>
                <option value="3">3 Rooms</option>
              </select>
            </div>
          </div>

          {/* Submit Button */}
          <div className="prem-search-btn-wrap">
            <button type="submit" className="prem-search-submit">
              Check Availability
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
