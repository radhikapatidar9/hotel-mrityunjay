import React, { useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { useScrollReveal } from "./hooks/useScrollReveal";

// Layouts
import PublicLayout from "./layouts/PublicLayout";
import AdminLayout from "./layouts/AdminLayout";

// Public Pages
import HomePage from "./pages/HomePage";
import RoomsPage from "./pages/RoomsPage";
import RoomDetailPage from "./pages/RoomDetailPage";
import FacilitiesPage from "./pages/FacilitiesPage";
import AboutPage from "./pages/AboutPage";
import ExplorePage from "./pages/ExplorePage";
import ContactPage from "./pages/ContactPage";
import PolicyPage from "./pages/PolicyPage";
import BookingPage from "./pages/BookingPage";
import BookingSuccessPage from "./pages/BookingSuccessPage";
import BookingFailurePage from "./pages/BookingFailurePage";
import TrackBookingPage from "./pages/TrackBookingPage";
import CustomerLoginPage from "./pages/CustomerLoginPage";
import CustomerRegisterPage from "./pages/CustomerRegisterPage";
import MyBookingsPage from "./pages/MyBookingsPage";
import NotFoundPage from "./pages/NotFoundPage";

// Admin Pages
import AdminLoginPage from "./pages/AdminLoginPage";
import AdminDashboardPage from "./pages/AdminDashboardPage";

const PAGE_TITLES = {
  "/": "Hotel Mahamrityunjay, Ujjain | Official Website & Online Booking",
  "/rooms": "Deluxe Rooms & Tariff | Hotel Mahamrityunjay, Ujjain",
  "/book": "Book Your Stay | Hotel Mahamrityunjay, Ujjain",
  "/about": "About Us | Hotel Mahamrityunjay, Ujjain",
  "/contact": "Contact & Location | Hotel Mahamrityunjay, Ujjain",
  "/facilities": "Facilities & Amenities | Hotel Mahamrityunjay, Ujjain",
  "/explore": "Explore Ujjain | Hotel Mahamrityunjay",
  "/login": "Guest Sign In | Hotel Mahamrityunjay",
  "/register": "Guest Registration | Hotel Mahamrityunjay",
  "/my-bookings": "My Bookings | Hotel Mahamrityunjay",
  "/track-booking": "Track Reservation | Hotel Mahamrityunjay",
  "/admin/login": "Staff Login | Hotel Mahamrityunjay",
  "/admin": "Admin Dashboard | Hotel Mahamrityunjay",
};

function RouteObserver() {
  const location = useLocation();
  useScrollReveal(location.pathname);

  useEffect(() => {
    if (!location.hash) {
      window.scrollTo(0, 0);
    }

    if (location.pathname.startsWith("/admin")) {
      document.body.classList.add("is-admin");
    } else {
      document.body.classList.remove("is-admin");
    }

    const title = PAGE_TITLES[location.pathname] || "Hotel Mahamrityunjay, Ujjain";
    document.title = title;
  }, [location.pathname]);

  return null;
}

export default function App() {
  return (
    <>
      <RouteObserver />
      <Routes>
        {/* Public Routes with Header, Footer, WhatsApp Float */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/rooms" element={<RoomsPage />} />
          <Route path="/rooms/:id" element={<RoomDetailPage />} />
          <Route path="/facilities" element={<FacilitiesPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/policy/:slug" element={<PolicyPage />} />
          <Route path="/book" element={<BookingPage />} />
          <Route path="/booking-success/:reference" element={<BookingSuccessPage />} />
          <Route path="/booking-failed" element={<BookingFailurePage />} />
          <Route path="/track-booking" element={<TrackBookingPage />} />
          <Route path="/login" element={<CustomerLoginPage />} />
          <Route path="/register" element={<CustomerRegisterPage />} />
          <Route path="/my-bookings" element={<MyBookingsPage />} />
          <Route path="/profile" element={<MyBookingsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* Admin Login Route */}
        <Route path="/admin/login" element={<AdminLoginPage />} />

        {/* Protected Admin Dashboard Route */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboardPage />} />
        </Route>
      </Routes>
    </>
  );
}
