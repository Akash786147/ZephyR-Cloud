import { isValidSubdomain, isValidDockerImage, isValidPort } from "../utils/helpers.js";

/**
 * Validate deployment request body
 */
export function validateDeployment(req, res, next) {
  const { subdomain, image, repoUrl, internalPort } = req.body || {};

  // Required fields
  if (!subdomain || !internalPort) {
    return res.status(400).json({
      success: false,
      error: "Validation failed",
      message: "Missing required fields: subdomain, internalPort",
    });
  }

  // Note: User identification is now handled by auth middleware (req.user)

  // Require Source (Image OR Repo)
  if (!image && !repoUrl) {
    return res.status(400).json({
      success: false,
      error: "Validation failed",
      message: "Must provide either 'image' or 'repoUrl'",
    });
  }

  // Validate subdomain
  if (!isValidSubdomain(subdomain)) {
    return res.status(400).json({
      success: false,
      error: "Validation failed",
      message: "Invalid subdomain format. Use lowercase letters, numbers, and hyphens only.",
    });
  }

  // Validate image if provided
  if (image && !isValidDockerImage(image)) {
    return res.status(400).json({
      success: false,
      error: "Validation failed",
      message: "Invalid Docker image format",
    });
  }

  // Validate port
  if (!isValidPort(internalPort)) {
    return res.status(400).json({
      success: false,
      error: "Validation failed",
      message: "Invalid port number. Must be between 1 and 65535.",
    });
  }

  next();
}
