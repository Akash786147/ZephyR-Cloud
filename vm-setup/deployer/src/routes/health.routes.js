import { Router } from "express";
import { HealthController } from "../controllers/health.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = Router();
const controller = new HealthController();

// Public health check (no auth required)
router.get("/health", controller.health);

// Protected stats endpoint
router.get("/stats", authenticate, controller.stats);

export default router;


