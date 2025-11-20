import dotenv from "dotenv";

dotenv.config();

/**
 * Application configuration
 */
export const config = {
  // Server
  port: process.env.PORT || 4000,
  nodeEnv: process.env.NODE_ENV || "development",

  // Database
  databaseUrl: process.env.DATABASE_URL,

  // Docker
  dockerSocket: process.env.DOCKER_SOCKET || "/var/run/docker.sock",
  
  // Security
  apiToken: process.env.DEPLOYER_API_TOKEN,
  jwtSecret: process.env.JWT_SECRET || "default-secret-change-me",
};

/**
 * Validate required environment variables
 */
export function validateConfig() {
  const required = ["databaseUrl", "apiToken"];
  const missing = required.filter((key) => !config[key]);

  if (missing.length > 0) {
    console.warn(`⚠️  Missing recommended environment variables: ${missing.join(", ")}`);
  }
  
  if (config.jwtSecret === "default-secret-change-me" && config.nodeEnv === "production") {
    console.warn("⚠️  Using default JWT secret in production!");
  }

  console.log("✅ Configuration loaded");
}
