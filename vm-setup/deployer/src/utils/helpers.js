/**
 * Utility functions
 */

/**
 * Sanitize subdomain - remove invalid characters
 * @param {string} subdomain - Subdomain to sanitize
 * @returns {string} Sanitized subdomain
 */
export function sanitizeSubdomain(subdomain) {
  return subdomain.replace(/[^a-z0-9-]/gi, "").toLowerCase();
}

/**
 * Validate subdomain format
 * @param {string} subdomain - Subdomain to validate
 * @returns {boolean} True if valid
 */
export function isValidSubdomain(subdomain) {
  const regex = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/i;
  return regex.test(subdomain);
}

/**
 * Validate image format
 * @param {string} image - Docker image name
 * @returns {boolean} True if valid
 */
export function isValidDockerImage(image) {
  // Basic validation for Docker image format
  const regex = /^[a-z0-9]+((\.|_|__|-+)[a-z0-9]+)*(\/[a-z0-9]+((\.|_|__|-+)[a-z0-9]+)*)*(:[\w][\w.-]{0,127})?$/i;
  return regex.test(image);
}

/**
 * Validate port number
 * @param {number} port - Port number
 * @returns {boolean} True if valid
 */
export function isValidPort(port) {
  return Number.isInteger(port) && port > 0 && port <= 65535;
}

/**
 * Format error response
 * @param {Error|string} error - Error object or message
 * @returns {Object} Formatted error response
 */
export function formatError(error) {
  if (error instanceof Error) {
    return {
      error: error.message,
      stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
    };
  }
  return { error: String(error) };
}

/**
 * Async handler wrapper for express routes
 * @param {Function} fn - Async function to wrap
 * @returns {Function} Express middleware function
 */
export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/**
 * Generate random string
 * @param {number} length - Length of string
 * @returns {string} Random string
 */
export function generateRandomString(length = 32) {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}


