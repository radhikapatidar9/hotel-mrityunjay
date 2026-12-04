import React, { useState } from "react";
import PageHero from "../components/PageHero.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";
import { HOTEL } from "../utils/constants.js";
import { submitEnquiry } from "../services/api.js";
import { Icon } from "../components/Icons.jsx";

export default function ContactPage() {
  const { t } = useLanguage();
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    subject: "Room Booking Enquiry",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const res = await submitEnquiry(form);
      if (res.success) {
        setSuccessMsg("Jai Shri Mahakal! Your enquiry has been received. Our reception team will call you shortly.");
        setForm({
          name: "",
          phone: "",
          email: "",
          subject: "Room Booking Enquiry",
          message: "",
        });
      }
    } catch (err) {
      setErrorMsg(err.message || "Failed to submit enquiry. Please call our reception directly.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageHero
        crumb={t("nav_contact")}
        title={t("contact_title")}
        text="Get in touch with Hotel Mahamrityunjay for advance reservations, group bookings, or temple darshan transport."
      />

      <section className="section reveal-on-scroll">
        <div className="container split" style={{ alignItems: "flex-start" }}>
          {/* ENQUIRY FORM */}
          <div className="card">
            <h2 style={{ fontSize: "1.4rem", marginBottom: "6px" }}>{t("enquiry_title")}</h2>
            <p className="muted" style={{ fontSize: "0.92rem", marginBottom: "20px" }}>
              Fill in your details and our front desk will get back to you within 30 minutes.
            </p>

            {successMsg && (
              <div style={{ background: "#ecfdf5", border: "1px solid #a7f3d0", color: "#065f46", padding: "12px", borderRadius: "6px", marginBottom: "18px", fontSize: "0.95rem" }}>
                ✓ {successMsg}
              </div>
            )}

            {errorMsg && (
              <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#991b1b", padding: "12px", borderRadius: "6px", marginBottom: "18px", fontSize: "0.95rem" }}>
                ⚠ {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>{t("name")} *</label>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>{t("phone")} *</label>
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="10-digit mobile number"
                    required
                  />
                </div>

                <div className="form-group full">
                  <label>{t("email")}</label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="youremail@example.com"
                  />
                </div>

                <div className="form-group full">
                  <label>{t("message")} *</label>
                  <textarea
                    name="message"
                    rows="4"
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Tell us your travel dates, room requirements, or special requests..."
                    required
                  ></textarea>
                </div>
              </div>

              <button type="submit" className="btn btn-gold full" disabled={loading} style={{ marginTop: "16px" }}>
                {loading ? "Sending Enquiry..." : t("send")}
              </button>
            </form>
          </div>

          

          {/* CONTACT INFO & MAP */}
          <div>
            <div className="card" style={{ marginBottom: "24px" }}>
              <h3 style={{ marginBottom: "14px" }}>Hotel Reception & Address</h3>

              <div className="contact-line" style={{ marginBottom: "14px" }}>
                <Icon name="pin" />
                <span>
                  <strong>{HOTEL.name}</strong><br />
                  {HOTEL.address}<br />
                  <small className="muted">Plus Code: {HOTEL.plusCode}</small>
                </span>
              </div>

              <div className="contact-line" style={{ marginBottom: "14px" }}>
                <Icon name="phone" />
                <div style={{ flex: 1 }}>
                  <strong>Reception Phone (24 Hours):</strong><br />
                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "6px" }}>
                    <a
                      href={`tel:${HOTEL.phone.replace(/\s/g, "")}`}
                      className="btn btn-gold btn-sm"
                      style={{ padding: "8px 14px", textDecoration: "none" }}
                    >
                      Call {HOTEL.phone}
                    </a>
                    {HOTEL.alternatePhone && (
                      <a
                        href={`tel:${HOTEL.alternatePhone.replace(/\s/g, "")}`}
                        className="btn btn-outline btn-sm"
                        style={{ padding: "8px 14px", textDecoration: "none" }}
                      >
                        Call {HOTEL.alternatePhone}
                      </a>
                    )}
                  </div>
                </div>
              </div>

              <div className="contact-line" style={{ marginBottom: "14px" }}>
                <Icon name="chat" />
                <div>
                  <strong>WhatsApp Front Desk:</strong><br />
                  <a
                    href={`https://wa.me/${HOTEL.whatsapp}?text=Jai%20Shri%20Mahakal,%20I%20would%20like%20to%20enquire%20about%20room%20availability%20at%20Hotel%20Mahamrityunjay`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-sm"
                    style={{
                      background: "#25D366",
                      color: "#fff",
                      marginTop: "6px",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px",
                      textDecoration: "none",
                      fontWeight: 600,
                    }}
                  >
                    Chat on WhatsApp (+91 {HOTEL.whatsapp.slice(2)})
                  </a>
                </div>
              </div>

              <div className="contact-line" style={{ marginBottom: "14px" }}>
                <Icon name="user" />
                <span>
                  <strong>Hotel Owner:</strong><br />
                  {HOTEL.ownerName}
                </span>
              </div>

              <div className="contact-line" style={{ marginBottom: "14px" }}>
                <Icon name="mail" />
                <span>
                  <strong>Email Reservations:</strong><br />
                  <a href={`mailto:${HOTEL.email}`} style={{ color: "var(--walnut)", fontWeight: "600" }}>
                    {HOTEL.email}
                  </a>
                </span>
              </div>

              <div className="contact-line">
                <Icon name="clock" />
                <span>
                  <strong>Front Desk Timings:</strong><br />
                  Open 24 hours · 7 days a week
                </span>
              </div>

              <div style={{ marginTop: "20px" }}>
                <a
                  className="btn btn-dark full"
                  target="_blank"
                  rel="noopener noreferrer"
                  href={HOTEL.mapLink}
                  style={{ textAlign: "center" }}
                >
                  {t("get_directions")}
                </a>
              </div>
            </div>

            <div className="map-wrap" style={{ height: "260px" }}>
              <iframe
                title="Hotel Location Map"
                src={HOTEL.mapEmbed}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              ></iframe>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
