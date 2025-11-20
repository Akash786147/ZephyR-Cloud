import { config } from "../config/env.js";
import jwt from "jsonwebtoken";

/**
 * Authentication middleware
 * Supports:
 * 1. System API Token (Admin access)
 * 2. User JWT Token (User access)
 */
export function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader?.replace("Bearer ", "");

  if (!token) {
    return res.status(401).json({
      success: false,
      error: "Unauthorized",
      message: "Authentication token required",
    });
  }

  // 1. Check System API Token
  if (token === config.apiToken) {
    req.user = { id: "system", role: "admin", isSystem: true };
    return next();
  }

  // 2. Check User JWT
  try {
    const decoded = jwt.verify(token, config.jwtSecret);
    req.user = { ...decoded, isSystem: false };
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      error: "Unauthorized",
      message: "Invalid authentication token",
    });
  }
}

/**
 * Require Admin Role middleware
 */
export function requireAdmin(req, res, next) {
  if (req.user?.role !== "admin" && !req.user?.isSystem) {
    return res.status(403).json({
      success: false,
      error: "Forbidden",
      message: "Admin access required",
    });
  }
  next();
}
