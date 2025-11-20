import { Router } from "express";
import healthRoutes from "./health.routes.js";
import deploymentRoutes from "./deployment.routes.js";
import authRoutes from "./auth.routes.js";

const router = Router();

// Mount routes
router.use("/", healthRoutes);
router.use("/", authRoutes);
router.use("/", deploymentRoutes);

export default router;
