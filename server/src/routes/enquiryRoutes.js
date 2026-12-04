import { Router } from "express";
import {
  submitEnquiry,
  getEnquiries,
  updateEnquiryStatus,
} from "../controllers/enquiryController.js";
import { requireAuth } from "../middleware/auth.js";
import { strictLimiter } from "../middleware/rateLimiter.js";

const router = Router();

// Public: Submit enquiry
router.post("/", strictLimiter, submitEnquiry);

// Protected: Staff view enquiries
router.get("/", requireAuth, getEnquiries);

// Protected: Staff update enquiry status
router.patch("/:id", requireAuth, updateEnquiryStatus);

export default router;
