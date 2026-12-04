import { Router } from "express";
import {
  getBookings,
  getBookingById,
  patchBookingById,
  updateBookingStatus,
  getInventoryMatrix,
  setInventoryBlock,
  createInventoryBlock,
  deleteInventoryBlock,
  getPricing,
  updatePricing,
  getCoupons,
  createCoupon,
  toggleCoupon,
  deleteCoupon,
  getStaff,
  createStaff,
  getCustomers,
  getCustomerById,
  getPayments,
  getEmailLogs,
  retryEmailDispatch,
  getDashboardStats,
  getRevenueReport,
  getOccupancyReport,
  getHotelSettings,
  updateHotelSettings,
  getAuditLogs,
} from "../controllers/adminController.js";
import { getEnquiries, updateEnquiryStatus } from "../controllers/enquiryController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { USER_ROLES } from "../config/constants.js";

const router = Router();

// Mandatory JWT + active admin check on all admin endpoints
router.use(requireAuth);

// Overview stats & analytics
router.get("/stats", getDashboardStats);
router.get("/dashboard", getDashboardStats);
router.get("/dashboard/stats", getDashboardStats);
router.get("/dashboard/revenue", getRevenueReport);
router.get("/dashboard/occupancy", getOccupancyReport);

// Bookings
router.get("/bookings", getBookings);
router.get("/bookings/:id", getBookingById);
router.patch("/bookings/:id", patchBookingById);
router.patch("/bookings/:id/status", patchBookingById);
router.post("/bookings", updateBookingStatus);

// Inventory Calendar, Availability & Blocking
router.get("/inventory", getInventoryMatrix);
router.get("/inventory/availability", getInventoryMatrix);
router.post("/inventory", setInventoryBlock);
router.patch("/inventory", setInventoryBlock);
router.post("/inventory/block", requireRole(USER_ROLES.OWNER, USER_ROLES.ADMIN, USER_ROLES.MANAGER), createInventoryBlock);
router.delete("/inventory/block/:id", requireRole(USER_ROLES.OWNER, USER_ROLES.ADMIN, USER_ROLES.MANAGER), deleteInventoryBlock);

// Dynamic Pricing
router.get("/pricing", getPricing);
router.post("/pricing", requireRole(USER_ROLES.OWNER, USER_ROLES.ADMIN, USER_ROLES.MANAGER), updatePricing);

// Hotel Settings
router.get("/settings", getHotelSettings);
router.patch("/settings", requireRole(USER_ROLES.OWNER, USER_ROLES.ADMIN, USER_ROLES.MANAGER), updateHotelSettings);

// Customers
router.get("/customers", getCustomers);
router.get("/customers/:id", getCustomerById);

// Enquiries
router.get("/enquiries", getEnquiries);
router.patch("/enquiries/:id", updateEnquiryStatus);

// Payments
router.get("/payments", getPayments);

// Coupons CRUD
router.get("/coupons", getCoupons);
router.post("/coupons", requireRole(USER_ROLES.OWNER, USER_ROLES.ADMIN, USER_ROLES.MANAGER), createCoupon);
router.patch("/coupons/:id", requireRole(USER_ROLES.OWNER, USER_ROLES.ADMIN, USER_ROLES.MANAGER), toggleCoupon);
router.delete("/coupons/:id", requireRole(USER_ROLES.OWNER, USER_ROLES.ADMIN, USER_ROLES.MANAGER), deleteCoupon);

// Staff Management (Owner / Admin / Manager)
router.get("/staff", requireRole(USER_ROLES.OWNER, USER_ROLES.ADMIN, USER_ROLES.MANAGER), getStaff);
router.post("/staff", requireRole(USER_ROLES.OWNER, USER_ROLES.ADMIN), createStaff);

// Email Logs & Retry Outbox
router.get("/email-logs", getEmailLogs);
router.post("/email-logs", retryEmailDispatch);
router.post("/email-logs/:id/retry", retryEmailDispatch);

// Audit Logs
router.get("/audit-logs", requireRole(USER_ROLES.OWNER, USER_ROLES.ADMIN, USER_ROLES.MANAGER), getAuditLogs);

export default router;
