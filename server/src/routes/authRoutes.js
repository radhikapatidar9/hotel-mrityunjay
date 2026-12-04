import { Router } from "express";
import { login, logout, getMe, refresh, changePassword } from "../controllers/authController.js";
import { requireAuth } from "../middleware/auth.js";
import { strictLimiter } from "../middleware/rateLimiter.js";

const router = Router();

router.post("/login", strictLimiter, login);
router.post("/refresh", strictLimiter, refresh);
router.post("/logout", logout);
router.get("/me", requireAuth, getMe);
router.post("/change-password", requireAuth, changePassword);

export default router;
