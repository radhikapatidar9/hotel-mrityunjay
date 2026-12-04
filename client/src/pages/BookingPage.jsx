import React, { useState, useEffect } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import PageHero from "../components/PageHero";
import { Icon } from "../components/Icons";
import { ROOMS, HOTEL } from "../utils/constants";
import { deluxeBedFront, hotelLogo } from "../assets";
import { useLanguage } from "../context/LanguageContext";
import { useAuth } from "../context/AuthContext";
import { getPricing, getAvailability, createBookingOrder, verifyPayment, reportPaymentFailure } from "../services/api";


export default function BookingPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { t, rn, inr, fmtDate: ctxFmtDate } = useLanguage();
  const { customer } = useAuth();

  const fmtDate = (d) => {
    if (typeof ctxFmtDate === "function") return ctxFmtDate(d);
    if (!d) return "";
    try {
      const date = typeof d === "string" && d.includes("-") ? new Date(`${d}T00:00:00`) : new Date(d);
      if (isNaN(date.getTime())) return String(d);
      return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
    } catch {
      return String(d);
    }
  };

  const getIsoDate = (d) => {
    const offset = d.getTimezoneOffset() * 60000;
    return new Date(d.getTime() - offset).toISOString().slice(0, 10);
  };
  const addDays = (dateStr, days) => {
    const d = new Date(`${dateStr}T00:00:00`);
    d.setDate(d.getDate() + days);
    return getIsoDate(d);
  };
  const nightsBetween = (a, b) => {
    return Math.round((new Date(`${b}T00:00:00`) - new Date(`${a}T00:00:00`)) / 864e5);
  };

  const today = getIsoDate(new Date());

  // URL query params
  const paramCi = searchParams.get("ci");
  const paramCo = searchParams.get("co");
  const paramRoom = searchParams.get("room");
  const paramCoupon = searchParams.get("coupon") || "";
  const paramAd = searchParams.get("ad") || "2";
  const paramCh = searchParams.get("ch") || "0";

  const initialCi = paramCi && paramCi >= today ? paramCi : today;
  const initialCo = paramCo && paramCo > initialCi ? paramCo : addDays(initialCi, 1);

  // User should only begin at Step 2 if BOTH valid ci & co were explicitly provided in the URL (e.g. from search panel)
  const hasExplicitDates = Boolean(paramCi && paramCo && paramCo > paramCi && paramCi >= today);

  // Booking state
  const [step, setStep] = useState(hasExplicitDates ? 2 : 1);
  const changeStep = (s) => {
    setErrorMsg("");
    setStep(s);
  };
  const [ci, setCi] = useState(initialCi);
  const [co, setCo] = useState(initialCo);
  const [ad, setAd] = useState(Number(paramAd));
  const [ch, setCh] = useState(Number(paramCh));
  const [roomQuantity, setRoomQuantity] = useState(Number(searchParams.get("rooms") || 1));
  const [extraBeds, setExtraBeds] = useState(0);
  const [roomId, setRoomId] = useState(paramRoom || "deluxe");
  const [coupon, setCoupon] = useState(paramCoupon);
  const [payMethod, setPayMethod] = useState("upi");
  const [errorMsg, setErrorMsg] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  // Guest details state
  const [guest, setGuest] = useState({
    name: "",
    phone: "",
    email: "",
    city: "",
    eta: "Not sure",
    gst: "",
    req: "",
    agree: true,
  });

  // Price calculations and quotes
  const [priceQuote, setPriceQuote] = useState(null);
  const [availabilityMap, setAvailabilityMap] = useState({});
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  // Sync search parameters if user navigates with new query params
  useEffect(() => {
    const ciParam = searchParams.get("ci");
    const coParam = searchParams.get("co");
    const roomParam = searchParams.get("room");
    const roomsParam = searchParams.get("rooms");
    const adParam = searchParams.get("ad");
    const chParam = searchParams.get("ch");
    const couponParam = searchParams.get("coupon");

    if (ciParam && ciParam >= today) setCi(ciParam);
    if (coParam) setCo(coParam);
    if (adParam) setAd(Number(adParam));
    if (chParam) setCh(Number(chParam));
    if (roomsParam) setRoomQuantity(Number(roomsParam));
    if (roomParam) setRoomId(roomParam);
    if (couponParam) setCoupon(couponParam);

    if (ciParam && coParam && coParam > ciParam && ciParam >= today) {
      setStep(2);
    }
  }, [searchParams]);

  // Pre-fill guest details if customer is logged in
  useEffect(() => {
    if (customer) {
      setGuest((prev) => ({
        ...prev,
        name: prev.name || customer.name || "",
        phone: prev.phone || customer.phone || "",
        email: prev.email || customer.email || "",
        city: prev.city || customer.city || "",
        gst: prev.gst || customer.gstNumber || "",
      }));
    }
  }, [customer]);

  // Fetch stay quotes whenever dates, room, quantity, extraBeds or coupon changes
  useEffect(() => {
    let isCancelled = false;

    async function fetchPricingData() {
      if (!roomId) return;
      try {
        const data = await getPricing({
          roomId,
          checkIn: ci,
          checkOut: co,
          adults: ad,
          children: ch,
          roomQuantity,
          extraBeds,
          couponCode: coupon,
        });
        if (!isCancelled && data.success) {
          setPriceQuote(data.price || data);
        }
      } catch (err) {
        console.error("Failed to fetch pricing:", err);
      }
    }

    async function fetchAvailabilityData() {
      try {
        const data = await getAvailability({ ci, co });
        if (!isCancelled && data.success && data.availability) {
          setAvailabilityMap(data.availability);
        }
      } catch (err) {
        console.error("Failed to fetch availability:", err);
      }
    }

    fetchPricingData();
    fetchAvailabilityData();

    return () => {
      isCancelled = true;
    };
  }, [ci, co, roomId, coupon, ad, ch, roomQuantity, extraBeds]);

  const handleStep1Submit = (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!ci) {
      setErrorMsg("Please select a check-in date.");
      return;
    }
    if (ci < today) {
      setErrorMsg("Check-in date cannot be in the past. Please select today or a future date.");
      return;
    }
    if (!co) {
      setErrorMsg("Please select a check-out date.");
      return;
    }
    if (co <= ci) {
      setErrorMsg("Check-out date must be strictly after check-in date.");
      return;
    }
    if (nightsBetween(ci, co) > 30) {
      setErrorMsg("For stays longer than 30 nights, please contact the hotel directly.");
      return;
    }
    if (!ad || ad < 1) {
      setErrorMsg("Please select at least 1 adult guest.");
      return;
    }
    if (!roomQuantity || roomQuantity < 1) {
      setErrorMsg("Please select at least 1 room.");
      return;
    }
    const maxAdults = roomQuantity * 3;
    const maxChildren = roomQuantity * 2;
    if (ad > maxAdults) {
      setErrorMsg(
        `Selected ${roomQuantity} room${roomQuantity > 1 ? "s" : ""} can accommodate up to ${maxAdults} adults (maximum 3 adults per room). Please increase the number of rooms or adjust adult guests.`
      );
      return;
    }
    if (ch > maxChildren) {
      setErrorMsg(
        `Selected ${roomQuantity} room${roomQuantity > 1 ? "s" : ""} can accommodate up to ${maxChildren} children (maximum 2 children per room). Please increase the number of rooms or adjust child guests.`
      );
      return;
    }

    changeStep(2);
  };

  const handleGuestSubmit = (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!guest.name || guest.name.trim().length < 2) {
      setErrorMsg("Please enter the guest's full name.");
      return;
    }
    const cleanPhone = guest.phone.replace(/\s+/g, "");
    if (!/^(\+?91[\s-]?)?[6-9]\d{9}$/.test(cleanPhone)) {
      setErrorMsg("Please enter a valid 10-digit Indian mobile number.");
      return;
    }
    if (!guest.email || !/^\S+@\S+\.\S+$/.test(guest.email)) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    if (!guest.agree) {
      setErrorMsg("Please accept the terms, cancellation policy and privacy policy.");
      return;
    }

    changeStep(4);
  };

  const handlePayment = async () => {
    setIsProcessing(true);
    setErrorMsg("");

    try {
      // 1. Create order on server with atomic 15-min inventory hold
      const orderData = await createBookingOrder({
        roomId,
        checkIn: ci,
        checkOut: co,
        adults: ad,
        children: ch,
        roomQuantity,
        extraBeds,
        guest,
        couponCode: coupon,
      });

      if (!orderData || !orderData.success) {
        throw new Error(orderData?.error || "Failed to initialize booking order.");
      }

      const { bookingReference, orderId, amountPaise, keyId, price } = orderData;

      // 2. Open Razorpay Standard Checkout (no simulated/fake payment bypass)
      if (typeof window === "undefined" || !window.Razorpay) {
        throw new Error(
          "Razorpay Checkout SDK could not be loaded. Please check your internet connection and refresh the page."
        );
      }

      const options = {
        key: keyId,
        amount: amountPaise,
        currency: "INR",
        name: HOTEL.name,
        description: `${price?.room?.name || "Deluxe Room"} (${price?.nights || nightsBetween(ci, co)} nights)`,
        image: hotelLogo,
        order_id: orderId,
        prefill: {
          name: guest.name,
          email: guest.email,
          contact: guest.phone,
        },
        theme: {
          color: "#b8873b",
        },
        handler: async function (response) {
          await verifyCompletedPayment({
            bookingReference,
            orderId: response.razorpay_order_id || orderId,
            paymentId: response.razorpay_payment_id,
            signature: response.razorpay_signature,
            price,
          });
        },
        modal: {
          ondismiss: async function () {
            await reportPaymentFailure({
              bookingReference,
              orderId,
              reason: "Customer cancelled payment checkout",
              releaseHold: false,
            }).catch(() => {});
            setIsProcessing(false);
            setErrorMsg("Payment cancelled. You can retry payment or choose another payment method.");
            navigate("/booking-failed", {
              state: {
                bookingReference,
                reason: "Customer cancelled payment checkout",
              },
            });
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", async function (response) {
        const failReason = response?.error?.description || "Payment failed at Razorpay gateway";
        await reportPaymentFailure({
          bookingReference,
          orderId,
          reason: failReason,
          releaseHold: false,
        }).catch(() => {});
        setIsProcessing(false);
        setErrorMsg(failReason);
      });
      rzp.open();
    } catch (err) {
      console.error("Booking payment error:", err);
      setErrorMsg(err.message || "An unexpected error occurred during payment.");
      setIsProcessing(false);
    }
  };

  const verifyCompletedPayment = async ({ bookingReference, orderId, paymentId, signature, price }) => {
    try {
      const verifyData = await verifyPayment({
        bookingReference,
        orderId,
        paymentId,
        signature,
        paymentMethod: payMethod,
      });

      if (!verifyData || !verifyData.success) {
        throw new Error(verifyData?.error || "Payment verification failed.");
      }

      const confirmedData = {
        ...verifyData,
        price: price || priceQuote,
        guest,
        paymentId,
        bookingReference,
        orderId,
      };
      setConfirmedBooking(confirmedData);
      setStep(5);
      navigate(`/booking-success/${bookingReference}`, { state: confirmedData });
    } catch (err) {
      setErrorMsg(err.message || "Payment verification failed.");
    } finally {
      setIsProcessing(false);
    }
  };

  const currentNights = nightsBetween(ci, co);
  const selectedRoomObj = ROOMS.find((r) => r.id === roomId) || ROOMS[0];

  return (
    <main id="app">
      <PageHero
        crumb={
          <>
            <Link to="/rooms">{t("nav_rooms")}</Link> / {t("book_now")}
          </>
        }
        title={step === 5 ? "Booking Confirmed" : t("book_title")}
      />

      <section className="section tight">
        <div className="container">
          {/* STEPPER */}
          <div className="stepper">
            {[
              { n: 1, label: t("step_search") },
              { n: 2, label: t("step_room") },
              { n: 3, label: t("step_details") },
              { n: 4, label: t("step_pay") },
              { n: 5, label: t("step_done") },
            ].map((s) => (
              <div
                key={s.n}
                className={step === s.n ? "on" : step > s.n ? "done" : ""}
                style={{ cursor: s.n < step && step < 5 ? "pointer" : "default" }}
                onClick={() => {
                  if (s.n < step && step < 5) {
                    changeStep(s.n);
                  }
                }}
                title={s.n < step && step < 5 ? `Return to ${s.label}` : ""}
              >
                <b>{step > s.n ? "✓" : s.n}</b>
                <span>{s.label}</span>
              </div>
            ))}
          </div>

          {/* CONFIRMATION / RECEIPT (STEP 5) */}
          {step === 5 && confirmedBooking ? (
            <div className="fade-in">
              <div className="confirm-head no-print">
                <div className="tick">
                  <Icon name="check" />
                </div>
                <h2>
                  Thank you, {confirmedBooking.guest?.name?.split(" ")[0]}!
                </h2>
                <p className="muted">
                  Your booking is confirmed. A confirmation receipt has been sent to{" "}
                  <strong>{confirmedBooking.guest?.email}</strong> and on WhatsApp
                  to <strong>{confirmedBooking.guest?.phone}</strong>.
                </p>
                <div className="bid">
                  {confirmedBooking.bookingReference}
                </div>
              </div>

              <div className="card invoice">
                <div className="inv-head">
                  <div>
                    <div className="brand">
                      <span className="brand-mark">
                        <span>M</span>
                      </span>
                      <span className="brand-text">
                        <strong>MAHAMRITYUNJAY</strong>
                        <small>Hotel · Ujjain</small>
                      </span>
                    </div>
                    <p className="muted" style={{ fontSize: ".8rem", margin: "10px 0 0", maxWidth: "40ch" }}>
                      {HOTEL.address}
                      <br />
                      GSTIN: {HOTEL.gstin}
                    </p>
                  </div>

                  <div style={{ textAlign: "right" }}>
                    <h3 style={{ margin: 0 }}>Booking Receipt</h3>
                    <p style={{ fontSize: ".85rem", margin: "6px 0 0" }}>
                      Booking ID:{" "}
                      <b>{confirmedBooking.bookingReference}</b>
                      <br />
                      Date: {fmtDate(today)}
                      <br />
                      Payment:{" "}
                      <b style={{ color: "var(--ok)" }}>
                        Paid ({payMethod.toUpperCase()})
                      </b>
                    </p>
                  </div>
                </div>

                <div className="form-grid" style={{ marginTop: "18px", fontSize: ".9rem" }}>
                  <div>
                    <b>Guest Details</b>
                    <br />
                    {confirmedBooking.guest?.name}
                    <br />
                    {confirmedBooking.guest?.phone}
                    <br />
                    {confirmedBooking.guest?.email}
                    {confirmedBooking.guest?.city && (
                      <>
                        <br />
                        {confirmedBooking.guest.city}
                      </>
                    )}
                  </div>
                  <div>
                    <b>Stay Details</b>
                    <br />
                    {fmtDate(ci)} → {fmtDate(co)}
                    <br />
                    {currentNights} {currentNights === 1 ? "night" : "nights"} ·{" "}
                    {ad} adults{ch ? `, ${ch} children` : ""}
                    <br />
                    Room: {selectedRoomObj?.name}
                  </div>
                </div>

                <table>
                  <thead>
                    <tr>
                      <th>Description</th>
                      <th style={{ textAlign: "right" }}>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>
                        {selectedRoomObj?.name} × {currentNights}{" "}
                        {currentNights === 1 ? "night" : "nights"}
                      </td>
                      <td>{inr(confirmedBooking.price?.baseAmountRupees || selectedRoomObj?.price * currentNights)}</td>
                    </tr>
                    {confirmedBooking.price?.extraBedAmountRupees > 0 && (
                      <tr>
                        <td>Extra Bed ({confirmedBooking.price.extraBeds} bed)</td>
                        <td>{inr(confirmedBooking.price.extraBedAmountRupees)}</td>
                      </tr>
                    )}
                    {confirmedBooking.price?.discountRupees > 0 && (
                      <tr>
                        <td>Discount ({coupon.toUpperCase()})</td>
                        <td style={{ color: "var(--ok)" }}>
                          −{inr(confirmedBooking.price.discountRupees)}
                        </td>
                      </tr>
                    )}
                    <tr>
                      <td>CGST 2.5%</td>
                      <td>{inr(Math.ceil((confirmedBooking.price?.gstRupees || (selectedRoomObj?.price * currentNights * 0.05)) / 2))}</td>
                    </tr>
                    <tr>
                      <td>SGST 2.5%</td>
                      <td>{inr(Math.floor((confirmedBooking.price?.gstRupees || (selectedRoomObj?.price * currentNights * 0.05)) / 2))}</td>
                    </tr>
                    <tr>
                      <th>Total Paid</th>
                      <th style={{ textAlign: "right" }}>
                        {inr(confirmedBooking.price?.totalAmountRupees || Math.round(selectedRoomObj?.price * currentNights * 1.05))}
                      </th>
                    </tr>
                  </tbody>
                </table>

                <p className="muted" style={{ fontSize: ".8rem" }}>
                  Check-in: {HOTEL.checkIn} · Check-out: {HOTEL.checkOut} (Subject to owner confirmation). Please carry a valid government photo ID for all adult guests.
                </p>

                <div
                  className="no-print"
                  style={{
                    display: "flex",
                    gap: "12px",
                    flexWrap: "wrap",
                    justifyContent: "center",
                    marginTop: "22px",
                  }}
                >
                  <button className="btn btn-dark" onClick={() => window.print()}>
                    Download / Print receipt
                  </button>
                  <Link className="btn btn-outline" to="/">
                    Back to home
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            /* BOOKING FLOW STEPS 1-4 */
            <div className="book-layout">
              <div className="fade-in">
                {/* STEP 1: DATES */}
                {step === 1 && (
                  <div className="card">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "10px" }}>
                      
                      <span className="tag" style={{ background: "rgba(184, 135, 59, 0.12)", color: "var(--walnut)", padding: "6px 14px", borderRadius: "20px", fontSize: "0.85rem", fontWeight: "600", border: "1px solid rgba(184, 135, 59, 0.3)" }}>
                        Selected Room: {selectedRoomObj?.name || "Deluxe Room"} ({inr(selectedRoomObj?.price || 3500)}/night + GST)
                      </span>
                      <h3 style={{ margin:14 }}>When are you visiting?</h3>
                    </div>

                    <form onSubmit={handleStep1Submit}>
                      <div className="form-grid" style={{ marginTop: "12px" }}>
                        <div className="input">
                          <label>{t("check_in")} *</label>
                          <input
                            type="date"
                            value={ci}
                            min={today}
                            onChange={(e) => {
                              const newCi = e.target.value;
                              setCi(newCi);
                              if (co <= newCi) setCo(addDays(newCi, 1));
                            }}
                            required
                          />
                        </div>

                        <div className="input">
                          <label>{t("check_out")} *</label>
                          <input
                            type="date"
                            value={co}
                            min={addDays(ci || today, 1)}
                            onChange={(e) => setCo(e.target.value)}
                            required
                          />
                        </div>

                        <div className="input">
                          <label>{t("adults")} *</label>
                          <select
                            value={ad}
                            onChange={(e) => setAd(Number(e.target.value))}
                          >
                            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => (
                              <option key={n} value={n}>
                                {n} {n === 1 ? "Adult" : "Adults"}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="input">
                          <label>{t("children")}</label>
                          <select
                            value={ch}
                            onChange={(e) => setCh(Number(e.target.value))}
                          >
                            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                              <option key={n} value={n}>
                                {n === 0 ? "No Children" : `${n} ${n === 1 ? "Child" : "Children"}`}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="input">
                          <label>Number of Rooms *</label>
                          <select
                            value={roomQuantity}
                            onChange={(e) => setRoomQuantity(Number(e.target.value))}
                          >
                            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                              <option key={n} value={n}>
                                {n} {n === 1 ? "Room" : "Rooms"}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="input">
                          <label>Extra Bed (₹1,000/night)</label>
                          <select
                            value={extraBeds}
                            onChange={(e) => setExtraBeds(Number(e.target.value))}
                          >
                            {[0, 1, 2, 3, 4, 5].map((n) => (
                              <option key={n} value={n}>
                                {n === 0 ? "No Extra Bed" : `${n} Extra Bed${n > 1 ? "s" : ""}`}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="input full">
                          <label>Promo code (optional)</label>
                          <input
                            value={coupon}
                            onChange={(e) => setCoupon(e.target.value.toUpperCase())}
                            placeholder="e.g. DIRECT5 or DARSHAN10"
                          />
                        </div>

                        {errorMsg && (
                          <div
                            className="full err"
                            style={{
                              background: "#fee2e2",
                              color: "#b91c1c",
                              padding: "12px 16px",
                              borderRadius: "6px",
                              fontSize: "0.9rem",
                              fontWeight: "500",
                              border: "1px solid #fecaca",
                            }}
                          >
                            ⚠ {errorMsg}
                          </div>
                        )}

                        <div
                          className="full"
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            gap: "12px",
                            flexWrap: "wrap",
                          }}
                        >
                          <button
                            type="button"
                            className="btn btn-outline"
                            onClick={() => navigate(-1)}
                          >
                            ← {t("back")}
                          </button>
                          <button className="btn btn-gold" type="submit" style={{ flex: 1, minWidth: "220px", padding: "14px", fontSize: "0.95rem" }}>
                            Check Availability &amp; Continue →
                          </button>
                        </div>
                      </div>
                    </form>
                  </div>
                )}

                {/* STEP 2: SELECT ROOM */}
                {step === 2 && (
                  <div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "12px",
                        flexWrap: "wrap",
                        marginBottom: "16px",
                      }}
                    >
                      <h3 style={{ margin: 0 }}>Available rooms</h3>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => changeStep(1)}
                      >
                        Change dates
                      </button>
                    </div>

                    {/* COMPARE TABLE */}
                    <table className="compare">
                      <thead>
                        <tr>
                          <th>Room Category</th>
                          {ROOMS.map((r) => (
                            <th key={r.id}>{rn(r)}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td>Total Inventory</td>
                          {ROOMS.map((r) => (
                            <td key={r.id}>{r.inventory} Rooms</td>
                          ))}
                        </tr>
                        <tr>
                          <td>Size</td>
                          {ROOMS.map((r) => (
                            <td key={r.id}>{r.size}</td>
                          ))}
                        </tr>
                        <tr>
                          <td>Occupancy</td>
                          {ROOMS.map((r) => (
                            <td key={r.id}>{r.occupancy}</td>
                          ))}
                        </tr>
                        <tr>
                          <td>Bed</td>
                          {ROOMS.map((r) => (
                            <td key={r.id}>{r.bed}</td>
                          ))}
                        </tr>
                        <tr>
                          <td>Tariff</td>
                          {ROOMS.map((r) => (
                            <td key={r.id}>
                              <b>{inr(r.price)} / night</b>
                            </td>
                          ))}
                        </tr>
                      </tbody>
                    </table>

                    {/* ROOM PICKERS */}
                    {ROOMS.map((r) => {
                      const avail = availabilityMap[r.id]?.available ?? r.inventory;
                      const maxAdultsAllowed = (r.maxAdults || 3) * roomQuantity;
                      const maxChildrenAllowed = (r.maxChildren || 2) * roomQuantity;
                      const fits = ad <= maxAdultsAllowed && ch <= maxChildrenAllowed;
                      const isSelectable = avail > 0 && fits;

                      let statusText = (
                        <span className="left" style={{ color: "var(--ok)" }}>
                          {avail} rooms available
                        </span>
                      );
                      if (avail === 0) {
                        statusText = (
                          <span className="left none">
                            Sold out for these dates
                          </span>
                        );
                      } else if (avail <= 4) {
                        statusText = (
                          <span className="left low">Only {avail} left!</span>
                        );
                      } else if (!fits) {
                        statusText = (
                          <span className="left low">
                            Fits max {maxAdultsAllowed} adults across {roomQuantity} room{roomQuantity > 1 ? "s" : ""}
                          </span>
                        );
                      }

                      return (
                        <div
                          key={r.id}
                          className={`pick ${roomId === r.id ? "sel" : ""}`}
                        >
                          <img src={deluxeBedFront} alt={r.name} style={{ objectFit: "cover" }} />
                          <div>
                            <h3 style={{ marginBottom: "4px" }}>{rn(r)}</h3>
                            <div
                              className="meta"
                              style={{ marginBottom: "6px" }}
                            >
                              <span>
                                <Icon name="size" /> {r.size}
                              </span>
                              <span>
                                <Icon name="user" /> {r.occupancy}
                              </span>
                              <span>
                                <Icon name="bed" /> {r.bed}
                              </span>
                            </div>
                            {statusText}
                          </div>

                          <div className="pr">
                            <div className="price">
                              {inr(r.price * currentNights * roomQuantity)}
                              <small>
                                {roomQuantity} {roomQuantity === 1 ? "room" : "rooms"} · {currentNights} {currentNights === 1 ? t("night") : t("nights")}
                              </small>
                            </div>

                            <button
                              type="button"
                              className={`btn ${
                                roomId === r.id ? "btn-gold" : "btn-outline"
                              } btn-sm`}
                              style={{
                                marginTop: "12px",
                                ...(!isSelectable ? { opacity: 0.4, cursor: "not-allowed" } : {}),
                              }}
                              disabled={!isSelectable}
                              onClick={() => {
                                setRoomId(r.id);
                                changeStep(3);
                              }}
                            >
                              Book This Room →
                            </button>
                          </div>
                        </div>
                      );
                    })}

                    {/* Room Quantity and Extra Bed in Step 2 */}
                    <div className="card" style={{ marginTop: "18px", padding: "16px", background: "var(--sand)" }}>
                      <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                        <div className="input" style={{ margin: 0 }}>
                          <label style={{ fontSize: "0.85rem", fontWeight: "600" }}>Number of Rooms</label>
                          <select
                            value={roomQuantity}
                            onChange={(e) => setRoomQuantity(Number(e.target.value))}
                          >
                            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                              <option key={n} value={n}>
                                {n} {n === 1 ? "Room" : "Rooms"}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="input" style={{ margin: 0 }}>
                          <label style={{ fontSize: "0.85rem", fontWeight: "600" }}>Extra Bed (₹1,000/night)</label>
                          <select
                            value={extraBeds}
                            onChange={(e) => setExtraBeds(Number(e.target.value))}
                          >
                            {[0, 1, 2, 3, 4, 5].map((n) => (
                              <option key={n} value={n}>
                                {n === 0 ? "No Extra Bed" : `${n} Extra Bed${n > 1 ? "s" : ""}`}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginTop: "20px",
                      }}
                    >
                      <button
                        type="button"
                        className="btn btn-outline"
                        onClick={() => changeStep(1)}
                      >
                        ← {t("back")}
                      </button>
                      <button
                        type="button"
                        className="btn btn-gold"
                        disabled={!roomId}
                        style={!roomId ? { opacity: 0.4 } : {}}
                        onClick={() => changeStep(3)}
                      >
                        Proceed to Guest Details →
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 3: GUEST DETAILS */}
                {step === 3 && (
                  <div className="card">
                    <h3>Guest details</h3>
                    <form onSubmit={handleGuestSubmit}>
                      <div className="form-grid" style={{ marginTop: "12px" }}>
                        <div className="input">
                          <label>{t("name")} *</label>
                          <input
                            value={guest.name}
                            onChange={(e) =>
                              setGuest({ ...guest, name: e.target.value })
                            }
                            placeholder="Full Name"
                            required
                          />
                        </div>

                        <div className="input">
                          <label>{t("phone")} *</label>
                          <input
                            type="tel"
                            value={guest.phone}
                            onChange={(e) =>
                              setGuest({ ...guest, phone: e.target.value })
                            }
                            placeholder="10-digit Indian mobile"
                            required
                          />
                        </div>

                        <div className="input">
                          <label>{t("email")} *</label>
                          <input
                            type="email"
                            value={guest.email}
                            onChange={(e) =>
                              setGuest({ ...guest, email: e.target.value })
                            }
                            placeholder="For booking confirmation"
                            required
                          />
                        </div>

                        <div className="input">
                          <label>City</label>
                          <input
                            value={guest.city}
                            onChange={(e) =>
                              setGuest({ ...guest, city: e.target.value })
                            }
                            placeholder="e.g. Indore, Delhi, Mumbai"
                          />
                        </div>

                        <div className="input">
                          <label>Expected arrival time</label>
                          <select
                            value={guest.eta}
                            onChange={(e) =>
                              setGuest({ ...guest, eta: e.target.value })
                            }
                          >
                            {[
                              "Not sure",
                              "Before 9 AM",
                              "9 AM – 12 PM",
                              "12 PM – 4 PM",
                              "4 PM – 8 PM",
                              "After 8 PM",
                            ].map((o) => (
                              <option key={o} value={o}>
                                {o}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="input">
                          <label>GST number (optional, for business)</label>
                          <input
                            value={guest.gst}
                            onChange={(e) =>
                              setGuest({ ...guest, gst: e.target.value.toUpperCase() })
                            }
                            placeholder="e.g. 23XXXXX0000X1Z5"
                          />
                        </div>

                        <div className="input full">
                          <label>Special requests</label>
                          <textarea
                            value={guest.req}
                            onChange={(e) =>
                              setGuest({ ...guest, req: e.target.value })
                            }
                            placeholder="Early check-in, extra bed, darshan guidance assistance…"
                          ></textarea>
                        </div>

                        <label
                          className="full"
                          style={{
                            display: "flex",
                            gap: "10px",
                            fontSize: ".88rem",
                            alignItems: "flex-start",
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={guest.agree}
                            onChange={(e) =>
                              setGuest({ ...guest, agree: e.target.checked })
                            }
                            style={{ marginTop: "5px" }}
                          />
                          <span>
                            I agree to the{" "}
                            <Link to="/policy/terms" style={{ color: "var(--gold)" }}>
                              terms & conditions
                            </Link>
                            ,{" "}
                            <Link to="/policy/refund" style={{ color: "var(--gold)" }}>
                              cancellation policy
                            </Link>{" "}
                            and{" "}
                            <Link to="/policy/privacy" style={{ color: "var(--gold)" }}>
                              privacy policy
                            </Link>
                            . Valid photo ID is required at check-in.
                          </span>
                        </label>

                        {errorMsg && <div className="full err">{errorMsg}</div>}

                        <div
                          className="full"
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                          }}
                        >
                          <button
                            type="button"
                            className="btn btn-outline"
                            onClick={() => changeStep(2)}
                          >
                            ← {t("back")}
                          </button>
                          <button type="submit" className="btn btn-gold">
                            {t("continue")}
                          </button>
                        </div>
                      </div>
                    </form>
                  </div>
                )}

                {/* STEP 4: PAYMENT */}
                {step === 4 && (
                  <div className="card">
                    <h3>Secure Payment</h3>
                    <p className="muted" style={{ fontSize: ".92rem" }}>
                      Choose your preferred payment method. Transactions are secured by 256-bit SSL encryption.
                    </p>

                    <div className="pay-methods">
                      {[
                        ["upi", "UPI / QR"],
                        ["card", "Debit / Credit Card"],
                        ["nb", "Net Banking"],
                      ].map((m) => (
                        <label key={m[0]}>
                          <input
                            type="radio"
                            name="pm"
                            value={m[0]}
                            checked={payMethod === m[0]}
                            onChange={(e) => setPayMethod(e.target.value)}
                          />
                          <span>{m[1]}</span>
                        </label>
                      ))}
                    </div>

                    <div className="gateway">
                      <span>Razorpay Standard Checkout</span>
                      <span>UPI</span>
                      <span>Cards</span>
                      <span>Net Banking</span>
                      <span>256-bit SSL</span>
                    </div>

                    {errorMsg && (
                      <div className="err" style={{ marginTop: "14px" }}>
                        {errorMsg}
                      </div>
                    )}

                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginTop: "22px",
                        gap: "12px",
                        flexWrap: "wrap",
                      }}
                    >
                      <button
                        type="button"
                        className="btn btn-outline"
                        onClick={() => changeStep(3)}
                        disabled={isProcessing}
                      >
                        ← {t("back")}
                      </button>
                      <button
                        type="button"
                        className="btn btn-gold"
                        onClick={handlePayment}
                        disabled={isProcessing}
                      >
                        {isProcessing
                          ? "Processing Payment…"
                          : `${t("pay_now")} ${inr(priceQuote?.totalAmountRupees || selectedRoomObj?.price * currentNights * 1.05)}`}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* SIDEBAR SUMMARY */}
              <aside className="card summary">
                <h3>{t("your_stay")}</h3>
                <div className="sum-row">
                  <span>{t("check_in")}</span>
                  <span>{fmtDate(ci)} (12:00 PM)</span>
                </div>
                <div className="sum-row">
                  <span>{t("check_out")}</span>
                  <span>{fmtDate(co)} (10:00 PM*)</span>
                </div>
                <div className="sum-row">
                  <span>{t("guests")}</span>
                  <span>
                    {ad} {t("adults")}
                    {ch ? `, ${ch} ${t("children")}` : ""}
                  </span>
                </div>
                <div className="sum-row">
                  <span>Duration</span>
                  <span>
                    {currentNights} {currentNights === 1 ? t("night") : t("nights")}
                  </span>
                </div>
                <div className="sum-row">
                  <span>Rooms Selected</span>
                  <span>
                    {roomQuantity} {roomQuantity === 1 ? "Room" : "Rooms"}
                  </span>
                </div>
                {extraBeds > 0 && (
                  <div className="sum-row">
                    <span>Extra Beds</span>
                    <span>{extraBeds}</span>
                  </div>
                )}

                {selectedRoomObj && (
                  <>
                    <div className="sum-row">
                      <span>Room Category</span>
                      <span>{rn(selectedRoomObj)}</span>
                    </div>
                    <div className="sum-row">
                      <span>{t("room_charges")}</span>
                      <span>
                        {inr(priceQuote?.baseAmountRupees || selectedRoomObj.price * currentNights)}
                      </span>
                    </div>
                    {priceQuote?.extraBedAmountRupees > 0 && (
                      <div className="sum-row">
                        <span>Extra Bed ({priceQuote.extraBeds} bed)</span>
                        <span>{inr(priceQuote.extraBedAmountRupees)}</span>
                      </div>
                    )}
                    {priceQuote?.discountRupees > 0 && (
                      <div className="sum-row" style={{ color: "var(--ok)" }}>
                        <span>
                          {t("discount")} ({coupon.toUpperCase()})
                        </span>
                        <span>−{inr(priceQuote.discountRupees)}</span>
                      </div>
                    )}
                    <div className="sum-row">
                      <span>{t("taxes")} (5% GST)</span>
                      <span>
                        {inr(priceQuote?.gstRupees || Math.round(selectedRoomObj.price * currentNights * 0.05))}
                      </span>
                    </div>
                    <div className="sum-row total">
                      <span>{t("total")}</span>
                      <span>
                        {inr(priceQuote?.totalAmountRupees || Math.round(selectedRoomObj.price * currentNights * 1.05))}
                      </span>
                    </div>
                    <p className="muted" style={{ fontSize: "0.75rem", marginTop: "12px", borderTop: "1px dashed #eee", paddingTop: "8px" }}>
                      *Note: Check-out time 10:00 PM is subject to hotel owner confirmation. Standard hotel turnaround is 11:00 AM.
                    </p>
                  </>
                )}
              </aside>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
