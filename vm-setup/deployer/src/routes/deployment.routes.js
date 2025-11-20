import { Router } from "express";
import { DeploymentController } from "../controllers/deployment.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { validateDeployment } from "../middlewares/validation.middleware.js";

const router = Router();
const controller = new DeploymentController();

// All routes require authentication
router.use(authenticate);

// Deploy a new container
router.post("/deploy", validateDeployment, controller.deploy);

// List all deployments
router.get("/deployments", controller.list);

// Get single deployment
router.get("/deployments/:subdomain", controller.get);

// Stop a deployment
router.post("/deployments/:subdomain/stop", controller.stop);

// Start a deployment
router.post("/deployments/:subdomain/start", controller.start);

// Delete a deployment
router.delete("/deployments/:subdomain", controller.delete);

// Get deployment logs
router.get("/deployments/:subdomain/logs", controller.logs);

// Get deployment history
router.get("/deployments/:subdomain/history", controller.history);

export default router;


