import { AuthService } from "../services/auth.service.js";
import { asyncHandler } from "../utils/helpers.js";

export class AuthController {
  constructor() {
    this.service = new AuthService();
  }

  register = asyncHandler(async (req, res) => {
    const result = await this.service.register(req.body);
    res.status(201).json({
      success: true,
      ...result,
    });
  });

  login = asyncHandler(async (req, res) => {
    const result = await this.service.login(req.body);
    res.json({
      success: true,
      ...result,
    });
  });

  me = asyncHandler(async (req, res) => {
    // req.user is set by auth middleware
    res.json({
      success: true,
      user: req.user,
    });
  });
}


