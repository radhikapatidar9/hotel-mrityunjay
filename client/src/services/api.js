import axios from "axios";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "";

const apiClient = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    "X-Requested-With": "XMLHttpRequest",
  },
});

async function request(method, url, data = undefined, params = undefined) {
  try {
    const res = await apiClient.request({ method, url, data, params });
    return res.data;
  } catch (err) {
    const serverMsg = err.response?.data?.error || err.message || "Request failed";
    const error = new Error(serverMsg);
    error.status = err.response?.status;
    error.data = err.response?.data;
    throw error;
  }
}

// 1. Public Rooms, Availability & Pricing
export async function getRooms() {
  return request("get", "/api/rooms");
}

export async function getRoomById(id) {
  return request("get", `/api/rooms/${id}`);
}

export async function getAvailability({ ci, co, room }) {
  return request("get", "/api/rooms/availability", undefined, { ci, co, ...(room ? { room } : {}) });
}

export async function getPricing(params) {
  return request("post", "/api/pricing", params);
}

// 2. Customer Authentication & Profile
export async function customerRegister(payload) {
  return request("post", "/api/auth/register", payload);
}

export async function customerLogin(payload) {
  return request("post", "/api/auth/login", payload);
}

export async function customerLogout() {
  return request("post", "/api/auth/logout");
}

export async function customerGetMe() {
  return request("get", "/api/auth/me");
}

export async function customerUpdateMe(payload) {
  return request("patch", "/api/auth/me", payload);
}

// 3. Booking & Payment Lifecycle
export async function createBookingOrder(bookingData) {
  return request("post", "/api/payments/create-order", bookingData);
}

export async function verifyPayment(paymentData) {
  return request("post", "/api/payments/verify", paymentData);
}

export async function reportPaymentFailure(payload) {
  return request("post", "/api/payments/failure", payload);
}

export async function retryBookingPayment(reference, payload = {}) {
  return request("post", `/api/bookings/${reference}/retry-payment`, payload);
}

export async function getMyBookings() {
  return request("get", "/api/bookings/my-bookings");
}

export async function getBookingByReference(reference, verification = {}) {
  return request("get", `/api/bookings/${reference}`, undefined, verification);
}

export async function cancelBookingByReference(reference, payload = {}) {
  return request("post", `/api/bookings/${reference}/cancel`, payload);
}

// 4. Guest Enquiries
export async function submitEnquiry(enquiryData) {
  return request("post", "/api/enquiries", enquiryData);
}

// 5. Admin Authentication
export async function adminLogin({ email, password }) {
  return request("post", "/api/admin/auth/login", { email, password });
}

export async function adminLogout() {
  return request("post", "/api/admin/auth/logout");
}

export async function adminGetMe() {
  return request("get", "/api/admin/auth/me");
}

// 6. Admin Dashboard APIs
export async function adminGetStats() {
  return request("get", "/api/admin/dashboard");
}

export async function adminGetBookings(params = {}) {
  return request("get", "/api/admin/bookings", undefined, params);
}

export async function adminGetBookingById(id) {
  return request("get", `/api/admin/bookings/${id}`);
}

export async function adminPatchBooking(id, payload) {
  return request("patch", `/api/admin/bookings/${id}`, payload);
}

export async function adminUpdateBooking(payload) {
  return request("post", "/api/admin/bookings", payload);
}

export async function adminGetInventory() {
  return request("get", "/api/admin/inventory");
}

export async function adminSetInventory(payload) {
  return request("patch", "/api/admin/inventory", payload);
}

export async function adminGetPricing() {
  return request("get", "/api/admin/pricing");
}

export async function adminUpdatePricing(payload) {
  return request("post", "/api/admin/pricing", payload);
}

export async function adminGetSettings() {
  return request("get", "/api/admin/settings");
}

export async function adminUpdateSettings(payload) {
  return request("patch", "/api/admin/settings", payload);
}

export async function adminGetCoupons() {
  return request("get", "/api/admin/coupons");
}

export async function adminCreateCoupon(payload) {
  return request("post", "/api/admin/coupons", payload);
}

export async function adminToggleCoupon(id, isActive) {
  return request("patch", `/api/admin/coupons/${id}`, { isActive });
}

export async function adminDeleteCoupon(id) {
  return request("delete", `/api/admin/coupons/${id}`);
}

export async function adminGetStaff() {
  return request("get", "/api/admin/staff");
}

export async function adminCreateStaff(payload) {
  return request("post", "/api/admin/staff", payload);
}

export async function adminGetEmailLogs() {
  return request("get", "/api/admin/email-logs");
}

export async function adminRetryEmail(logId) {
  return request("post", "/api/admin/email-logs", { logId });
}

export async function adminGetAuditLogs() {
  return request("get", "/api/admin/audit-logs");
}

export async function adminGetEnquiries(params = {}) {
  return request("get", "/api/enquiries", undefined, params);
}

export async function adminUpdateEnquiryStatus(id, status) {
  return request("patch", `/api/enquiries/${id}`, { status });
}

export async function adminGetCustomers(params = {}) {
  return request("get", "/api/admin/customers", undefined, params);
}

export async function adminGetPayments(params = {}) {
  return request("get", "/api/admin/payments", undefined, params);
}

export async function adminGetRevenue() {
  return request("get", "/api/admin/dashboard/revenue");
}

export async function adminGetOccupancy() {
  return request("get", "/api/admin/dashboard/occupancy");
}
