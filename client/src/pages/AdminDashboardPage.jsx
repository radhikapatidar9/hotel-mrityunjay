import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Icon } from "../components/Icons";
import { HOTEL, ROOMS } from "../utils/constants";
import {
  adminGetStats,
  adminGetBookings,
  adminUpdateBooking,
  adminGetInventory,
  adminSetInventory,
  adminGetPricing,
  adminUpdatePricing,
  adminGetCoupons,
  adminCreateCoupon,
  adminToggleCoupon,
  adminGetStaff,
  adminCreateStaff,
  adminGetEmailLogs,
  adminRetryEmail,
  adminGetEnquiries,
  adminUpdateEnquiryStatus,
  adminGetCustomers,
  adminGetSettings,
  adminUpdateSettings,
  adminGetAuditLogs,
} from "../services/api";

const MODULES = [
  ["Overview", [["dashboard", "Dashboard", "clock"]]],
  [
    "Operations",
    [
      ["bookings", "Bookings", "bed"],
      ["inventory", "Inventory", "desk"],
      ["guests", "Guests", "user"],
      ["enquiries", "Enquiries", "phone"],
      ["email_logs", "Email Logs", "clock"],
    ],
  ],
  [
    "Revenue",
    [
      ["rooms", "Rooms & Pricing", "size"],
      ["offers", "Offers & Coupons", "star"],
      ["reports", "Reports", "train"],
    ],
  ],
  [
    "Admin",
    [
      ["staff", "Staff & Roles", "user"],
      ["settings", "Settings", "ac"],
      ["audit_logs", "Audit Logs", "clock"],
    ],
  ],
];

export default function AdminDashboardPage() {
  const { user, logout } = useAuth();

  const [currentModule, setCurrentModule] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  // Data states
  const [dashboardStats, setDashboardStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [customersList, setCustomersList] = useState([]);
  const [inventoryMatrix, setInventoryMatrix] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [rates, setRates] = useState({ deluxe: 3500, weekendUplift: 10, extraBed: 1000 });
  const [offersList, setOffersList] = useState([]);
  const [blockedDates, setBlockedDates] = useState({});
  const [staffList, setStaffList] = useState([]);
  const [emailLogs, setEmailLogs] = useState([]);
  const [calendarDays, setCalendarDays] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [hotelSettings, setHotelSettings] = useState({
    basePriceRupees: 3500,
    extraBedPriceRupees: 1000,
    weekendSurchargePercent: 10,
    gstRatePercent: 5,
    checkInTime: "12:00 PM",
    checkOutTime: "10:00 PM",
    totalRooms: 22,
  });

  // Search & Filter state for bookings
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterSource, setFilterSource] = useState("");

  // Modals
  const [viewBookingModal, setViewBookingModal] = useState(null);
  const [newBookingModalOpen, setNewBookingModalOpen] = useState(false);
  const [newBookingForm, setNewBookingForm] = useState({
    name: "",
    phone: "",
    checkIn: new Date().toISOString().slice(0, 10),
    checkOut: new Date(Date.now() + 864e5).toISOString().slice(0, 10),
    roomId: "deluxe",
    source: "Walk-in",
    adults: 2,
    payment: "Paid",
  });

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 3500);
  };

  const inr = (n) => "₹" + Math.round(Number(n || 0)).toLocaleString("en-IN");

  // Load Admin Data
  const loadData = async () => {
    try {
      const [statsRes, bkRes, custRes, enqRes, invRes, rateRes, coupRes, staffRes, emailRes, settRes, auditRes] = await Promise.allSettled([
        adminGetStats(),
        adminGetBookings(),
        adminGetCustomers(),
        adminGetEnquiries(),
        adminGetInventory(),
        adminGetPricing(),
        adminGetCoupons(),
        adminGetStaff(),
        adminGetEmailLogs(),
        adminGetSettings(),
        adminGetAuditLogs(),
      ]);

      if (statsRes.status === "fulfilled" && statsRes.value?.success) {
        setDashboardStats(statsRes.value.stats || null);
      }
      if (bkRes.status === "fulfilled" && bkRes.value?.success) {
        setBookings(bkRes.value.bookings || []);
      }
      if (custRes.status === "fulfilled" && custRes.value?.success) {
        setCustomersList(custRes.value.customers || []);
      }
      if (enqRes.status === "fulfilled" && enqRes.value?.success) {
        setEnquiries(enqRes.value.enquiries || []);
      }
      if (invRes.status === "fulfilled" && invRes.value?.success) {
        setInventoryMatrix(invRes.value.matrix || []);
        const raw = invRes.value.blockedDates || {};
        const formatted = {};
        for (const [k, v] of Object.entries(raw)) {
          const normKey = k.includes("_") ? k.replace("_", "|") : k;
          if (v) formatted[normKey] = true;
        }
        setBlockedDates(formatted);
      }
      if (rateRes.status === "fulfilled" && rateRes.value?.success) {
        setRates(rateRes.value.rates || { deluxe: 3500, weekendUplift: 10, extraBed: 1000 });
      }
      if (coupRes.status === "fulfilled" && coupRes.value?.success) {
        setOffersList(
          coupRes.value.coupons.map((c) => ({
            id: c._id || c.id,
            code: c.code,
            title: c.title,
            off: Number(c.discount_percent || c.discountPercent || 0) / 100,
            active: c.is_active !== false && c.isActive !== false,
            uses: c.uses_count || c.usedCount || 0,
          }))
        );
      }
      if (staffRes.status === "fulfilled" && staffRes.value?.success) {
        setStaffList(staffRes.value.staff || []);
      }
      if (emailRes.status === "fulfilled" && emailRes.value?.success) {
        setEmailLogs(emailRes.value.logs || []);
      }
      if (settRes.status === "fulfilled" && settRes.value?.success && settRes.value.settings) {
        setHotelSettings(settRes.value.settings);
      }
      if (auditRes.status === "fulfilled" && auditRes.value?.success) {
        setAuditLogs(auditRes.value.auditLogs || auditRes.value.logs || []);
      }
    } catch (err) {
      console.error("Failed to load admin dashboard data:", err);
    }
  };

  useEffect(() => {
    loadData();

    // Init 14-day calendar window
    const now = Date.now();
    setCalendarDays(Array.from({ length: 14 }, (_, i) => new Date(now + i * 864e5)));
  }, []);

  const updateBookingStatus = async (id, newStatus) => {
    try {
      await adminUpdateBooking({
        action: "update_status",
        bookingId: id,
        status: newStatus,
      });

      setBookings((prev) =>
        prev.map((b) =>
          b.id === id || b.booking_reference === id ? { ...b, status: newStatus } : b
        )
      );
      showToast(`Booking ${id} status updated to ${newStatus}.`);
    } catch (err) {
      showToast(err.message || "Failed to update booking status.");
    }
  };

  const handleManualBookingSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = await adminUpdateBooking({
        action: "create_manual",
        newBooking: newBookingForm,
      });

      if (data?.success && data.booking) {
        setBookings((prev) => [data.booking, ...prev]);
        setNewBookingModalOpen(false);
        showToast("New manual reservation created successfully.");
      }
    } catch (err) {
      showToast(err.message || "Failed to create manual reservation.");
    }
  };

  const toggleBlockDate = async (roomCode, dateStr) => {
    const key = `${roomCode}|${dateStr}`;
    const willBlock = !blockedDates[key];
    try {
      const data = await adminSetInventory({
        roomCode,
        date: dateStr,
        isBlocked: willBlock,
      });

      if (data?.success) {
        setBlockedDates((prev) => {
          const copy = { ...prev };
          if (willBlock) copy[key] = true;
          else delete copy[key];
          return copy;
        });
        showToast(
          willBlock
            ? `Blocked ${roomCode} inventory for ${dateStr}.`
            : `Unblocked ${roomCode} inventory for ${dateStr}.`
        );
      }
    } catch (err) {
      showToast(err.message || "Failed to update inventory block.");
    }
  };

  const saveBaseRates = async () => {
    try {
      const data = await adminUpdatePricing({
        action: "update_base_rates",
        rates,
      });
      if (data?.success) {
        showToast("Room tariffs and surcharges saved successfully.");
      }
    } catch (err) {
      showToast(err.message || "Failed to save room tariffs.");
    }
  };

  const toggleOffer = async (index) => {
    const target = offersList[index];
    const newActive = !target.active;
    try {
      await adminToggleCoupon(target.id, newActive);
      setOffersList((prev) => {
        const next = [...prev];
        next[index] = { ...next[index], active: newActive };
        return next;
      });
      showToast(`Coupon ${target.code} is now ${newActive ? "active" : "inactive"}.`);
    } catch (err) {
      showToast(err.message || "Failed to update coupon status.");
    }
  };

  const createNewOffer = async (e) => {
    e.preventDefault();
    const form = e.target;
    const code = form.code.value.trim().toUpperCase();
    const title = form.title.value.trim();
    const discountPercent = Math.min(60, Number(form.off.value));
    try {
      const data = await adminCreateCoupon({
        code,
        title,
        discountPercent,
      });
      if (data?.success && data.coupon) {
        setOffersList((prev) => [
          {
            id: data.coupon._id || data.coupon.id,
            code: data.coupon.code,
            title: data.coupon.title,
            off: Number(data.coupon.discountPercent || data.coupon.discount_percent) / 100,
            active: data.coupon.isActive !== false,
            uses: 0,
          },
          ...prev,
        ]);
        form.reset();
        showToast(`Promo code ${code} activated successfully.`);
      }
    } catch (err) {
      showToast(err.message || "Failed to create promo coupon.");
    }
  };

  const handleCreateStaff = async (e) => {
    e.preventDefault();
    const form = e.target;
    const fullName = form.full_name.value.trim();
    const email = form.email.value.trim().toLowerCase();
    const role = form.role.value;
    try {
      const data = await adminCreateStaff({
        fullName,
        email,
        role,
      });
      if (data?.success && data.staff) {
        setStaffList((prev) => [...prev, data.staff]);
        form.reset();
        showToast(`Staff profile created for ${fullName}.`);
      }
    } catch (err) {
      showToast(err.message || "Failed to add staff member.");
    }
  };

  const handleRetryEmail = async (logId) => {
    try {
      showToast("Retrying email dispatch…");
      const data = await adminRetryEmail(logId);
      if (data?.success) {
        showToast("Email dispatched successfully!");
        const freshLogs = await adminGetEmailLogs();
        if (freshLogs?.success) setEmailLogs(freshLogs.logs);
      }
    } catch (err) {
      showToast(err.message || "Failed to dispatch email.");
    }
  };

  const exportCSV = () => {
    const rows = [
      ["Booking ID", "Guest", "Phone", "Room", "Check-in", "Check-out", "Nights", "Amount (INR)", "Status", "Source"],
      ...bookings.map((b) => [
        b.booking_reference || b.id,
        b.guest_name,
        b.guest_phone,
        b.room_name || "Deluxe Room",
        b.check_in_date,
        b.check_out_date,
        b.nights,
        Math.round((b.total_amount_paise || 0) / 100),
        b.status,
        b.source || "Website",
      ]),
    ];
    const csvContent =
      "data:text/csv;charset=utf-8," +
      rows.map((e) => e.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `hotel-mahamrityunjay-bookings-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    showToast("Bookings exported to CSV successfully.");
  };

  // Filtered bookings
  const filteredBookings = bookings.filter((b) => {
    const q = searchQuery.toLowerCase();
    const matchesQ =
      !q ||
      (b.booking_reference || b.id || "").toLowerCase().includes(q) ||
      (b.guest_name || "").toLowerCase().includes(q) ||
      (b.guest_phone || "").toLowerCase().includes(q);
    const matchesStatus = !filterStatus || (b.status || "").toLowerCase() === filterStatus.toLowerCase();
    const matchesSource = !filterSource || (b.source || "").toLowerCase() === filterSource.toLowerCase();
    return matchesQ && matchesStatus && matchesSource;
  });

  // Real KPIs from MongoDB dashboardStats (computed from bookings only if stats still loading)
  const totalRevenuePaise = dashboardStats?.totalRevenuePaise ?? 0;
  const confirmedCount = dashboardStats?.confirmedBookings ?? bookings.filter((b) => (b.status || "").toLowerCase() === "confirmed").length;
  const inHouseCount = dashboardStats?.activeGuests ?? bookings.filter((b) => (b.status || "").toLowerCase() === "checked_in").length;
  const pendingCount = dashboardStats?.pendingBookings ?? bookings.filter((b) => (b.status || "").toLowerCase() === "hold").length;
  const occupancyBars = dashboardStats?.occupancyOutlook14Days || [];

  return (
    <div className="adm">
      {/* SIDEBAR */}
      <aside className={`adm-side ${sidebarOpen ? "open" : ""}`} id="admSide">
        <Link
          className="brand"
          to="/admin"
          style={{ padding: "4px 8px 22px", display: "flex", alignItems: "center", gap: "10px", textDecoration: "none" }}
          onClick={() => setSidebarOpen(false)}
        >
          <span className="brand-mark">
            <span>M</span>
          </span>
          <span className="brand-text">
            <strong>MAHAMRITYUNJAY</strong>
            <small style={{ color: "#efe0c0", opacity: 0.8 }}>Admin Panel</small>
          </span>
        </Link>

        {MODULES.map((grp) => (
          <React.Fragment key={grp[0]}>
            <div className="grp">{grp[0]}</div>
            {grp[1].map((m) => (
              <button
                key={m[0]}
                type="button"
                className={`w-full text-left flex items-center gap-3 p-2.5 rounded text-sm font-semibold mb-0.5 cursor-pointer border-none ${
                  currentModule === m[0]
                    ? "on bg-[#b8873b] text-white"
                    : "bg-transparent text-[#efe0c0]/80 hover:bg-white/5 hover:text-white"
                }`}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  width: "100%",
                  padding: "8px 12px",
                  borderRadius: "6px",
                  marginBottom: "2px",
                  fontSize: "0.85rem",
                  color: currentModule === m[0] ? "#fff" : "rgba(239, 224, 192, 0.8)",
                  backgroundColor: currentModule === m[0] ? "#b8873b" : "transparent",
                  border: "none",
                  cursor: "pointer",
                }}
                onClick={() => {
                  setCurrentModule(m[0]);
                  setSidebarOpen(false);
                }}
              >
                <Icon name={m[2]} />
                <span>{m[1]}</span>
              </button>
            ))}
          </React.Fragment>
        ))}

        <div className="grp">Site & Session</div>
        <Link
          to="/"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            padding: "8px 12px",
            borderRadius: "6px",
            color: "rgba(239, 224, 192, 0.8)",
            textDecoration: "none",
            fontSize: "0.85rem",
          }}
        >
          <Icon name="arrow" />
          View Website
        </Link>
        <button
          type="button"
          onClick={logout}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            width: "100%",
            padding: "8px 12px",
            borderRadius: "6px",
            color: "rgba(239, 224, 192, 0.8)",
            backgroundColor: "transparent",
            border: "none",
            cursor: "pointer",
            fontSize: "0.85rem",
            textAlign: "left",
          }}
        >
          <Icon name="nosmoke" />
          Log Out
        </button>
      </aside>

      {/* MAIN ADMIN AREA */}
      <div className="adm-main">
        {/* TOP BAR */}
        <div className="adm-top">
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <button
              className="adm-menu"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle navigation menu"
            >
              <span></span>
              <span></span>
              <span></span>
            </button>
            <h1 style={{ textTransform: "capitalize" }}>
              {MODULES.flatMap((g) => g[1]).find((m) => m[0] === currentModule)?.[1] || "Dashboard"}
            </h1>
          </div>

          <div className="adm-user">
            <span className="who" style={{ textAlign: "right" }}>
              <b>{user?.name || "Hotel Owner"}</b>
              <br />
              <small className="muted" style={{ textTransform: "uppercase" }}>
                Role: {user?.role || "Owner"}
              </small>
            </span>
            <span className="avatar">HM</span>
          </div>
        </div>

        {/* BODY */}
        <div className="adm-body fade-in">
          {toastMsg && (
            <div className="success" style={{ marginBottom: "16px", padding: "10px 14px", backgroundColor: "#e5f3ea", color: "#2b8a3e", borderRadius: "6px", border: "1px solid #b2f2bb" }}>
              {toastMsg}
            </div>
          )}

          {/* VIEW: DASHBOARD */}
          {currentModule === "dashboard" && (
            <div>
              <div className="kpis">
                <div className="kpi">
                  <small>Confirmed Stays</small>
                  <b>{confirmedCount}</b>
                  <span>active reservations</span>
                </div>
                <div className="kpi">
                  <small>In-House Guests</small>
                  <b>{inHouseCount}</b>
                  <span>currently checked in</span>
                </div>
                <div className="kpi">
                  <small>15-Min Holds</small>
                  <b>{pendingCount}</b>
                  <span>active checkout holds</span>
                </div>
                <div className="kpi">
                  <small>Total Revenue</small>
                  <b>{inr(totalRevenuePaise / 100)}</b>
                  <span>including 5% GST</span>
                </div>
              </div>

              <div className="cols-2">
                <div className="panel">
                  <h3>Occupancy Outlook — Next 14 Days</h3>
                  <div className="bars">
                    {(occupancyBars.length > 0
                      ? occupancyBars
                      : calendarDays.map((d) => ({ date: d.toISOString().slice(0, 10), occupancyPercent: 0 }))
                    ).map((dayItem, idx) => (
                      <div key={dayItem.date || idx} style={{ height: `${Math.max(4, dayItem.occupancyPercent || 0)}%` }} title={`${dayItem.date}: ${dayItem.occupancyPercent || 0}% occupied (${dayItem.occupiedRooms || 0}/${dayItem.totalRooms || 22} rooms)`}>
                        <span>{dayItem.occupancyPercent || 0}%</span>
                      </div>
                    ))}
                  </div>
                  <div className="bar-labels">
                    {(occupancyBars.length > 0 ? occupancyBars : Array.from({ length: 14 }, (_, i) => ({ date: `D${i + 1}` }))).map(
                      (dayItem, idx) => (
                        <span key={idx}>{dayItem.date?.length === 10 ? dayItem.date.slice(5) : `D${idx + 1}`}</span>
                      )
                    )}
                  </div>
                </div>

                <div className="panel">
                  <h3>
                    Quick Actions
                    <button
                      className="mini"
                      onClick={() => setNewBookingModalOpen(true)}
                    >
                      + New Manual Booking
                    </button>
                  </h3>
                  <div style={{ display: "grid", gap: "10px" }}>
                    <button
                      className="btn btn-outline"
                      style={{ textAlign: "left", justifyContent: "flex-start", padding: "10px 14px" }}
                      onClick={() => setCurrentModule("inventory")}
                    >
                      <Icon name="desk" /> Manage 14-Day Inventory Calendar
                    </button>
                    <button
                      className="btn btn-outline"
                      style={{ textAlign: "left", justifyContent: "flex-start", padding: "10px 14px" }}
                      onClick={() => setCurrentModule("rooms")}
                    >
                      <Icon name="size" /> Adjust Base Tariffs & Weekend Pricing
                    </button>
                    <button
                      className="btn btn-outline"
                      style={{ textAlign: "left", justifyContent: "flex-start", padding: "10px 14px" }}
                      onClick={() => setCurrentModule("offers")}
                    >
                      <Icon name="star" /> Create Promotional Coupons
                    </button>
                    <button
                      className="btn btn-outline"
                      style={{ textAlign: "left", justifyContent: "flex-start", padding: "10px 14px" }}
                      onClick={exportCSV}
                    >
                      <Icon name="train" /> Export Bookings CSV
                    </button>
                  </div>
                </div>
              </div>

              <div className="panel" style={{ marginTop: "20px" }}>
                <h3>Recent Bookings</h3>
                <div className="tbl-wrap">
                  <table className="tbl">
                    <thead>
                      <tr>
                        <th>Booking ID</th>
                        <th>Guest</th>
                        <th>Dates</th>
                        <th>Nights</th>
                        <th>Total (INR)</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookings.slice(0, 5).map((b) => (
                        <tr key={b.booking_reference || b.id}>
                          <td><b>{b.booking_reference || b.id}</b></td>
                          <td>
                            {b.guest_name}
                            <br />
                            <small className="muted">{b.guest_phone}</small>
                          </td>
                          <td>{b.check_in_date} → {b.check_out_date}</td>
                          <td>{b.nights}</td>
                          <td><b>{inr((b.total_amount_paise || 0) / 100)}</b></td>
                          <td>
                            <span
                              className={`badge ${
                                b.status === "confirmed"
                                  ? "b-ok"
                                  : b.status === "hold"
                                  ? "b-warn"
                                  : b.status === "cancelled"
                                  ? "b-bad"
                                  : "b-info"
                              }`}
                            >
                              {b.status}
                            </span>
                          </td>
                          <td>
                            <button
                              className="mini"
                              onClick={() => setViewBookingModal(b)}
                            >
                              Details
                            </button>
                          </td>
                        </tr>
                      ))}
                      {bookings.length === 0 && (
                        <tr>
                          <td colSpan="7" style={{ textAlign: "center", padding: "20px", color: "#888" }}>
                            No bookings recorded yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: BOOKINGS */}
          {currentModule === "bookings" && (
            <div>
              <div className="panel">
                <div className="toolbar">
                  <input
                    type="text"
                    placeholder="Search by ID, name or phone…"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                  >
                    <option value="">All Statuses</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="hold">Hold (15 Min)</option>
                    <option value="checked_in">Checked In</option>
                    <option value="checked_out">Checked Out</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                  <select
                    value={filterSource}
                    onChange={(e) => setFilterSource(e.target.value)}
                  >
                    <option value="">All Sources</option>
                    <option value="Website">Website Direct</option>
                    <option value="Walk-in">Walk-in</option>
                    <option value="OTA">OTA / Phone</option>
                  </select>
                  <button className="btn btn-gold btn-sm" onClick={() => setNewBookingModalOpen(true)}>
                    + New Manual Booking
                  </button>
                  <button className="btn btn-outline btn-sm" onClick={exportCSV}>
                    Export CSV
                  </button>
                </div>

                <div className="tbl-wrap">
                  <table className="tbl">
                    <thead>
                      <tr>
                        <th>Booking ID</th>
                        <th>Guest Details</th>
                        <th>Room Category</th>
                        <th>Dates</th>
                        <th>Pax</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Update Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredBookings.map((b) => (
                        <tr key={b.booking_reference || b.id}>
                          <td><b>{b.booking_reference || b.id}</b></td>
                          <td>
                            <strong>{b.guest_name}</strong>
                            <br />
                            <small className="muted">{b.guest_phone} · {b.guest_email}</small>
                          </td>
                          <td>{b.room_name || "Deluxe Room"}</td>
                          <td>
                            {b.check_in_date} → {b.check_out_date}
                            <br />
                            <small className="muted">({b.nights} {b.nights === 1 ? "night" : "nights"})</small>
                          </td>
                          <td>{b.adults} Ad{b.children ? `, ${b.children} Ch` : ""}</td>
                          <td><b>{inr((b.total_amount_paise || 0) / 100)}</b></td>
                          <td>
                            <span
                              className={`badge ${
                                b.status === "confirmed"
                                  ? "b-ok"
                                  : b.status === "hold"
                                  ? "b-warn"
                                  : b.status === "cancelled"
                                  ? "b-bad"
                                  : "b-info"
                              }`}
                            >
                              {b.status}
                            </span>
                          </td>
                          <td>
                            <select
                              value={b.status}
                              onChange={(e) => updateBookingStatus(b.booking_reference || b.id, e.target.value)}
                              style={{ width: "120px" }}
                            >
                              <option value="confirmed">Confirmed</option>
                              <option value="hold">Hold</option>
                              <option value="checked_in">Checked In</option>
                              <option value="checked_out">Checked Out</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                          </td>
                          <td>
                            <button className="mini" onClick={() => setViewBookingModal(b)}>
                              View
                            </button>
                          </td>
                        </tr>
                      ))}
                      {filteredBookings.length === 0 && (
                        <tr>
                          <td colSpan="9" style={{ textAlign: "center", padding: "30px", color: "#888" }}>
                            No bookings matching filter criteria.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: INVENTORY CALENDAR */}
          {currentModule === "inventory" && (
            <div className="panel">
              <h3>
                14-Day Room Inventory Management (22 Deluxe Rooms)
                <small className="muted" style={{ fontWeight: 400, fontSize: "0.85rem" }}>
                  Click any cell to block / unblock inventory dates server-side.
                </small>
              </h3>

              <div className="tbl-wrap" style={{ marginTop: "16px" }}>
                <table className="cal">
                  <thead>
                    <tr>
                      <th>Room Category</th>
                      {calendarDays.map((d, i) => (
                        <th key={i}>
                          {d.toLocaleDateString("en-IN", { weekday: "short" })}
                          <br />
                          {d.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>
                        <b>Deluxe Room</b>
                        <br />
                        <small className="muted">Total: 22 rooms</small>
                      </td>
                      {calendarDays.map((d, i) => {
                        const dateStr = d.toISOString().slice(0, 10);
                        const key = `DELUXE|${dateStr}`;
                        const isBlocked = blockedDates[key];
                        const invRow = inventoryMatrix.find((m) => m.date === dateStr);
                        const avail = invRow ? invRow.availableRooms : 22;

                        return (
                          <td
                            key={i}
                            className={isBlocked ? "blocked" : "free"}
                            onClick={() => toggleBlockDate("DELUXE", dateStr)}
                            title={
                              isBlocked
                                ? "Click to unblock date"
                                : `${avail} available (${invRow?.occupiedRooms || 0} occupied, ${invRow?.heldRooms || 0} held) — click to block`
                            }
                          >
                            {isBlocked ? (
                              <b style={{ color: "var(--bad)" }}>BLOCKED</b>
                            ) : (
                              <div>
                                <b style={{ color: avail > 0 ? "var(--ok)" : "var(--bad)" }}>{avail} Avail</b>
                              </div>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  </tbody>
                </table>
              </div>

              <div style={{ marginTop: "16px", display: "flex", gap: "20px", fontSize: "0.85rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <div style={{ width: "16px", height: "16px", backgroundColor: "#eef6f0", border: "1px solid #b2f2bb" }}></div>
                  <span>Available for Online Booking</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <div style={{ width: "16px", height: "16px", background: "repeating-linear-gradient(45deg, #eee, #eee 4px, #f8f8f8 4px, #f8f8f8 8px)", border: "1px solid #ccc" }}></div>
                  <span>Blocked by Front Desk (Unavailable)</span>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: ROOMS & PRICING */}
          {currentModule === "rooms" && (
            <div className="panel">
              <h3>Room Tariffs & Pricing Rules</h3>
              <p className="muted" style={{ fontSize: "0.9rem", marginBottom: "20px" }}>
                Base prices, weekend surcharges, and extra bed additions. All prices are calculated in integer paise server-side.
              </p>

              <div className="form-grid" style={{ maxWidth: "540px" }}>
                <div className="input">
                  <label>Deluxe Room Base Tariff (₹ / Night)</label>
                  <input
                    type="number"
                    value={rates.deluxe}
                    onChange={(e) => setRates({ ...rates, deluxe: Number(e.target.value) })}
                    min="1000"
                    step="100"
                  />
                  <small className="muted">Document baseline: ₹3,500 + 5% GST</small>
                </div>

                <div className="input">
                  <label>Weekend Surcharge (%)</label>
                  <input
                    type="number"
                    value={rates.weekendUplift}
                    onChange={(e) => setRates({ ...rates, weekendUplift: Number(e.target.value) })}
                    min="0"
                    max="50"
                  />
                  <small className="muted">Applied automatically on Friday & Saturday nights (+10%)</small>
                </div>

                <div className="input full">
                  <label>Extra Bed Tariff (₹ / Night)</label>
                  <input
                    type="number"
                    value={rates.extraBed}
                    onChange={(e) => setRates({ ...rates, extraBed: Number(e.target.value) })}
                    min="0"
                    step="100"
                  />
                  <small className="muted">Document baseline: ₹1,000 / night for 3rd adult</small>
                </div>

                <div className="full" style={{ marginTop: "14px" }}>
                  <button className="btn btn-gold" onClick={saveBaseRates}>
                    Save Pricing Rules
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: OFFERS & COUPONS */}
          {currentModule === "offers" && (
            <div className="panel">
              <h3>Active Promotional Coupons</h3>
              <div className="cols-2" style={{ marginTop: "16px" }}>
                <div className="tbl-wrap">
                  <table className="tbl">
                    <thead>
                      <tr>
                        <th>Code</th>
                        <th>Title</th>
                        <th>Discount</th>
                        <th>Usage</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {offersList.map((c, idx) => (
                        <tr key={c.id || c.code}>
                          <td><b>{c.code}</b></td>
                          <td>{c.title}</td>
                          <td><b>{Math.round(c.off * 100)}%</b></td>
                          <td>{c.uses} uses</td>
                          <td>
                            <span className={`badge ${c.active ? "b-ok" : "b-bad"}`}>
                              {c.active ? "Active" : "Inactive"}
                            </span>
                          </td>
                          <td>
                            <button className="mini" onClick={() => toggleOffer(idx)}>
                              {c.active ? "Deactivate" : "Activate"}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="card">
                  <h4>Create New Coupon</h4>
                  <form onSubmit={createNewOffer} style={{ display: "grid", gap: "12px", marginTop: "12px" }}>
                    <div className="input">
                      <label>Coupon Code</label>
                      <input name="code" placeholder="e.g. DARSHAN10" required />
                    </div>
                    <div className="input">
                      <label>Title / Description</label>
                      <input name="title" placeholder="e.g. Mahakal Darshan Discount" required />
                    </div>
                    <div className="input">
                      <label>Discount Percentage (%)</label>
                      <input name="off" type="number" min="1" max="50" defaultValue="10" required />
                    </div>
                    <button type="submit" className="btn btn-gold">
                      Create Coupon
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: GUESTS */}
          {currentModule === "guests" && (
            <div className="panel">
              <h3>Guest Database</h3>
              <div className="tbl-wrap">
                <table className="tbl">
                  <thead>
                    <tr>
                      <th>Guest Name</th>
                      <th>Mobile</th>
                      <th>Email</th>
                      <th>City</th>
                      <th>Reservations</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customersList.map((c) => (
                      <tr key={c._id || c.email}>
                        <td><b>{c.name}</b></td>
                        <td>{c.phone}</td>
                        <td>{c.email}</td>
                        <td>{c.city || "—"}</td>
                        <td>
                          {c.totalBookings || 0} stays · {inr(c.totalSpentRupees || 0)}
                        </td>
                      </tr>
                    ))}
                    {customersList.length === 0 && (
                      <tr>
                        <td colSpan="5" style={{ textAlign: "center", padding: "20px", color: "#888" }}>
                          No registered guests found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW: ENQUIRIES */}
          {currentModule === "enquiries" && (
            <div className="panel">
              <h3>Customer Enquiries</h3>
              <div className="tbl-wrap">
                <table className="tbl">
                  <thead>
                      <tr>
                        <th>Date</th>
                        <th>Sender</th>
                        <th>Contact</th>
                        <th>Subject</th>
                        <th>Message</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {enquiries.map((enq) => (
                        <tr key={enq._id || enq.id}>
                          <td>{new Date(enq.createdAt || Date.now()).toLocaleDateString("en-IN")}</td>
                          <td><b>{enq.name}</b></td>
                          <td>
                            {enq.phone}
                            <br />
                            <small className="muted">{enq.email}</small>
                          </td>
                          <td><b>{enq.subject || "General Enquiry"}</b></td>
                          <td>{enq.message}</td>
                          <td>
                            <select
                              value={enq.status || "new"}
                              onChange={async (e) => {
                                const nextStatus = e.target.value;
                                try {
                                  await adminUpdateEnquiryStatus(enq._id || enq.id, nextStatus);
                                  setEnquiries((prev) =>
                                    prev.map((item) =>
                                      (item._id || item.id) === (enq._id || enq.id)
                                        ? { ...item, status: nextStatus }
                                        : item
                                    )
                                  );
                                  showToast("Enquiry status updated.");
                                } catch (err) {
                                  showToast(err.message || "Failed to update enquiry.");
                                }
                              }}
                              style={{ width: "110px" }}
                            >
                              <option value="new">New</option>
                              <option value="contacted">Contacted</option>
                              <option value="resolved">Resolved</option>
                              <option value="archived">Archived</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                      {enquiries.length === 0 && (
                        <tr>
                          <td colSpan="6" style={{ textAlign: "center", padding: "20px", color: "#888" }}>
                            No customer enquiries submitted yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW: EMAIL LOGS */}
          {currentModule === "email_logs" && (
            <div className="panel">
              <h3>Transactional Email Dispatch Outbox</h3>
              <div className="tbl-wrap">
                <table className="tbl">
                  <thead>
                    <tr>
                      <th>Timestamp</th>
                      <th>Recipient</th>
                      <th>Template</th>
                      <th>Subject</th>
                      <th>Status</th>
                      <th>Attempts</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {emailLogs.map((log) => (
                      <tr key={log._id || log.id}>
                        <td>{new Date(log.createdAt || Date.now()).toLocaleTimeString("en-IN")}</td>
                        <td><b>{log.recipient}</b></td>
                        <td>{log.type || log.template}</td>
                        <td>{log.subject}</td>
                        <td>
                          <span className={`badge ${log.status === "sent" ? "b-ok" : log.status === "failed" ? "b-bad" : "b-warn"}`}>
                            {log.status}
                          </span>
                        </td>
                        <td>{log.attempts || 1}</td>
                        <td>
                          {log.status === "failed" && (
                            <button className="mini" onClick={() => handleRetryEmail(log._id || log.id)}>
                              Retry Dispatch
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                    {emailLogs.length === 0 && (
                      <tr>
                        <td colSpan="7" style={{ textAlign: "center", padding: "20px", color: "#888" }}>
                          No outbox logs recorded yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW: REPORTS */}
          {currentModule === "reports" && (
            <div className="panel">
              <h3>Revenue & Occupancy Analytics</h3>
              <div className="kpis" style={{ marginTop: "16px" }}>
                <div className="kpi">
                  <small>Gross Booking Value</small>
                  <b>{inr(totalRevenuePaise / 100)}</b>
                  <span>all confirmed stays</span>
                </div>
                <div className="kpi">
                  <small>Net Room Revenue</small>
                  <b>{inr((totalRevenuePaise / 100) / 1.05)}</b>
                  <span>excluding 5% GST</span>
                </div>
                <div className="kpi">
                  <small>GST Remittance (5%)</small>
                  <b>{inr((totalRevenuePaise / 100) - ((totalRevenuePaise / 100) / 1.05))}</b>
                  <span>CGST 2.5% + SGST 2.5%</span>
                </div>
                <div className="kpi">
                  <small>Average Stay Length</small>
                  <b>{dashboardStats?.averageStayNights || 0} Nights</b>
                  <span>pilgrim darshan stays</span>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: STAFF */}
          {currentModule === "staff" && (
            <div className="panel">
              <h3>Authorized Staff & Role-Based Access</h3>
              <div className="cols-2" style={{ marginTop: "16px" }}>
                <div className="tbl-wrap">
                  <table className="tbl">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {staffList.map((s) => (
                        <tr key={s._id || s.id}>
                          <td><b>{s.fullName || s.name || "Staff Member"}</b></td>
                          <td>{s.email}</td>
                          <td>
                            <span className="badge b-info" style={{ textTransform: "uppercase" }}>
                              {s.role}
                            </span>
                          </td>
                          <td>
                            <span className="badge b-ok">Active</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="card">
                  <h4>Add New Staff Member</h4>
                  <form onSubmit={handleCreateStaff} style={{ display: "grid", gap: "12px", marginTop: "12px" }}>
                    <div className="input">
                      <label>Full Name</label>
                      <input name="full_name" placeholder="Staff Name" required />
                    </div>
                    <div className="input">
                      <label>Official Email</label>
                      <input name="email" type="email" placeholder="staff@hotel" required />
                    </div>
                    <div className="input">
                      <label>Access Role</label>
                      <select name="role" defaultValue="reception">
                        <option value="owner">Owner (Full Superuser Access)</option>
                        <option value="manager">Manager (Operations & Rates)</option>
                        <option value="reception">Reception (Bookings & Check-in)</option>
                        <option value="housekeeping">Housekeeping (Room Status Only)</option>
                      </select>
                    </div>
                    <button type="submit" className="btn btn-gold">
                      Create Staff Account
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: SETTINGS */}
          {currentModule === "settings" && (
            <div className="panel">
              <h3>Hotel Operational Information & Dynamic Settings</h3>
              <p className="muted" style={{ fontSize: "0.88rem", marginBottom: "16px" }}>
                Modify base tariff, GST%, extra bed charges, and check-in/out policies stored dynamically in database.
              </p>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    const res = await adminUpdateSettings(hotelSettings);
                    if (res.success) {
                      showToast("Hotel settings updated successfully!");
                    }
                  } catch (err) {
                    showToast(err.message || "Failed to update settings");
                  }
                }}
                className="form-grid"
                style={{ maxWidth: "680px" }}
              >
                <div className="input">
                  <label>Base Deluxe Room Tariff (₹ / Night)</label>
                  <input
                    type="number"
                    value={hotelSettings.basePriceRupees || 3500}
                    onChange={(e) =>
                      setHotelSettings({ ...hotelSettings, basePriceRupees: Number(e.target.value) })
                    }
                    min="1000"
                    max="50000"
                    required
                  />
                </div>

                <div className="input">
                  <label>Extra Bed Charge (₹ / Night)</label>
                  <input
                    type="number"
                    value={hotelSettings.extraBedPriceRupees || 1000}
                    onChange={(e) =>
                      setHotelSettings({ ...hotelSettings, extraBedPriceRupees: Number(e.target.value) })
                    }
                    min="0"
                    max="10000"
                    required
                  />
                </div>

                <div className="input">
                  <label>Weekend Uplift (%)</label>
                  <input
                    type="number"
                    value={hotelSettings.weekendSurchargePercent ?? 10}
                    onChange={(e) =>
                      setHotelSettings({ ...hotelSettings, weekendSurchargePercent: Number(e.target.value) })
                    }
                    min="0"
                    max="100"
                    required
                  />
                </div>

                <div className="input">
                  <label>GST Rate (%)</label>
                  <input
                    type="number"
                    value={hotelSettings.gstRatePercent ?? 5}
                    onChange={(e) =>
                      setHotelSettings({ ...hotelSettings, gstRatePercent: Number(e.target.value) })
                    }
                    min="0"
                    max="28"
                    required
                  />
                </div>

                <div className="input">
                  <label>Standard Check-In Time</label>
                  <input
                    value={hotelSettings.checkInTime || "12:00 PM"}
                    onChange={(e) =>
                      setHotelSettings({ ...hotelSettings, checkInTime: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="input">
                  <label>Standard Check-Out Time</label>
                  <input
                    value={hotelSettings.checkOutTime || "10:00 PM"}
                    onChange={(e) =>
                      setHotelSettings({ ...hotelSettings, checkOutTime: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="input">
                  <label>Total Deluxe Rooms</label>
                  <input
                    type="number"
                    value={hotelSettings.totalRooms || 22}
                    onChange={(e) =>
                      setHotelSettings({ ...hotelSettings, totalRooms: Number(e.target.value) })
                    }
                    min="1"
                    max="100"
                    required
                  />
                </div>

                <div className="input">
                  <label>Hotel GSTIN</label>
                  <input value={HOTEL.gstin} readOnly style={{ background: "#f5f5f5" }} />
                </div>

                <div className="input full">
                  <label>Physical Address</label>
                  <input value={HOTEL.address} readOnly style={{ background: "#f5f5f5" }} />
                </div>

                <div className="input full">
                  <button type="submit" className="btn btn-gold">
                    Save Hotel Settings
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* VIEW: AUDIT LOGS */}
          {currentModule === "audit_logs" && (
            <div className="panel">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
                <div>
                  <h3 style={{ margin: 0 }}>Security & Administrative Audit Logs</h3>
                  <p className="muted" style={{ margin: "4px 0 0", fontSize: "0.85rem" }}>
                    Immutable record of all administrative modifications, inventory blocks, and price updates.
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={async () => {
                    const res = await adminGetAuditLogs();
                    if (res.success) setAuditLogs(res.auditLogs || res.logs || []);
                  }}
                >
                  Refresh Logs
                </button>
              </div>

              {auditLogs.length === 0 ? (
                <div style={{ textAlign: "center", padding: "40px", color: "var(--muted)" }}>
                  No audit log entries recorded yet.
                </div>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table>
                    <thead>
                      <tr>
                        <th>Timestamp</th>
                        <th>Actor</th>
                        <th>Role</th>
                        <th>Action</th>
                        <th>Resource</th>
                        <th>IP Address</th>
                      </tr>
                    </thead>
                    <tbody>
                      {auditLogs.map((log, idx) => (
                        <tr key={log._id || idx}>
                          <td style={{ fontSize: "0.82rem" }}>
                            {log.createdAt ? new Date(log.createdAt).toLocaleString("en-IN") : "—"}
                          </td>
                          <td style={{ fontWeight: 600 }}>{log.actorEmail || "system"}</td>
                          <td>
                            <span className="badge">{log.actorRole || "owner"}</span>
                          </td>
                          <td>
                            <code>{log.action}</code>
                          </td>
                          <td>{log.resource || "—"}</td>
                          <td style={{ fontSize: "0.82rem", color: "var(--muted)" }}>
                            {log.ipAddress || "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* VIEW BOOKING DETAILS MODAL */}
      {viewBookingModal && (
        <div className="modal">
          <div className="card" style={{ padding: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ margin: 0 }}>
                Booking {viewBookingModal.booking_reference || viewBookingModal.id}
              </h3>
              <button
                className="mini"
                onClick={() => setViewBookingModal(null)}
              >
                ✕ Close
              </button>
            </div>

            <div className="form-grid" style={{ marginTop: "16px", fontSize: "0.9rem" }}>
              <div>
                <b>Guest Information</b>
                <br />
                {viewBookingModal.guest_name}
                <br />
                {viewBookingModal.guest_phone}
                <br />
                {viewBookingModal.guest_email}
              </div>
              <div>
                <b>Stay Details</b>
                <br />
                {viewBookingModal.check_in_date} → {viewBookingModal.check_out_date}
                <br />
                {viewBookingModal.nights} nights · {viewBookingModal.adults} adults
              </div>
            </div>

            <div style={{ marginTop: "18px", borderTop: "1px solid #eee", paddingTop: "12px" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Total Amount:</span>
                <b>{inr((viewBookingModal.total_amount_paise || 0) / 100)}</b>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: "6px" }}>
                <span>Status:</span>
                <span className="badge b-ok">{viewBookingModal.status}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* NEW MANUAL BOOKING MODAL */}
      {newBookingModalOpen && (
        <div className="modal">
          <div className="card" style={{ padding: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ margin: 0 }}>Create Walk-In / Manual Reservation</h3>
              <button
                className="mini"
                onClick={() => setNewBookingModalOpen(false)}
              >
                ✕ Close
              </button>
            </div>

            <form onSubmit={handleManualBookingSubmit} style={{ display: "grid", gap: "12px", marginTop: "16px" }}>
              <div className="input">
                <label>Guest Full Name</label>
                <input
                  required
                  value={newBookingForm.name}
                  onChange={(e) => setNewBookingForm({ ...newBookingForm, name: e.target.value })}
                  placeholder="Guest Name"
                />
              </div>

              <div className="input">
                <label>Mobile Number</label>
                <input
                  required
                  type="tel"
                  value={newBookingForm.phone}
                  onChange={(e) => setNewBookingForm({ ...newBookingForm, phone: e.target.value })}
                  placeholder="10-digit Mobile"
                />
              </div>

              <div className="form-grid">
                <div className="input">
                  <label>Check-In Date</label>
                  <input
                    type="date"
                    required
                    value={newBookingForm.checkIn}
                    onChange={(e) => setNewBookingForm({ ...newBookingForm, checkIn: e.target.value })}
                  />
                </div>
                <div className="input">
                  <label>Check-Out Date</label>
                  <input
                    type="date"
                    required
                    value={newBookingForm.checkOut}
                    onChange={(e) => setNewBookingForm({ ...newBookingForm, checkOut: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-grid">
                <div className="input">
                  <label>Room Category</label>
                  <select
                    value={newBookingForm.roomId}
                    onChange={(e) => setNewBookingForm({ ...newBookingForm, roomId: e.target.value })}
                  >
                    <option value="deluxe">Deluxe Room (22 Rooms)</option>
                  </select>
                </div>
                <div className="input">
                  <label>Booking Source</label>
                  <select
                    value={newBookingForm.source}
                    onChange={(e) => setNewBookingForm({ ...newBookingForm, source: e.target.value })}
                  >
                    <option value="Walk-in">Walk-in</option>
                    <option value="Phone">Phone Call</option>
                    <option value="OTA">OTA / Partner</option>
                  </select>
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "12px" }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setNewBookingModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-gold">
                  Create Reservation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
