import { Router } from "express";
import {
  registerCustomer,
  loginCustomer,
  logoutCustomer,
  getCustomerMe,
  updateCustomerMe,
} from "../controllers/customerAuthController.js";
import { requireCustomerAuth } from "../middleware/auth.js";
import { strictLimiter } from "../middleware/rateLimiter.js";

const router = Router();

router.post("/register", strictLimiter, registerCustomer);
router.post("/login", strictLimiter, loginCustomer);
router.post("/logout", logoutCustomer);
router.get("/me", requireCustomerAuth, getCustomerMe);
router.patch("/me", requireCustomerAuth, updateCustomerMe);

export default router;
