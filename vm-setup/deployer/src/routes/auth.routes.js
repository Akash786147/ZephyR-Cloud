import { Router } from "express";
import { AuthController } from "../controllers/auth.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = Router();
const controller = new AuthController();

router.post("/auth/register", controller.register);
router.post("/auth/login", controller.login);
router.get("/auth/me", authenticate, controller.me);

export default router;


