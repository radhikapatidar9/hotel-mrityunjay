import { Router } from "express";
import { calculatePricing } from "../controllers/pricingController.js";

const router = Router();
router.post("/", calculatePricing);

export default router;
