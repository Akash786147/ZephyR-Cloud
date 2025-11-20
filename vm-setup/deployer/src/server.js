import { createApp } from "./app.js";
import { config, validateConfig } from "./config/env.js";
import { initializeDatabase, closeDatabase } from "./config/database.js";
import { initializeDocker } from "./config/docker.js";

/**
 * Start the server
 */
async function startServer() {
  try {
    // Validate configuration
    validateConfig();

    // Initialize connections
    initializeDatabase(config.databaseUrl);
    initializeDocker(config.dockerSocket);

    // Create Express app
    const app = createApp();

    // Start listening
    const server = app.listen(config.port, () => {
      console.log("\n🚀 Zephyr Deployer API");
      console.log(`   Port: ${config.port}`);
      console.log(`   Environment: ${config.nodeEnv}`);
      console.log(`   Base Domain: ${config.baseDomain}`);
      console.log(`   Database: ${config.databaseUrl ? "connected" : "not configured"}`);
      console.log(`   Docker: connected`);
      console.log(`\n✅ Server is ready!\n`);
    });

    // Graceful shutdown
    const shutdown = async (signal) => {
      console.log(`\n${signal} received, closing connections...`);
      
      server.close(() => {
        console.log("HTTP server closed");
      });

      await closeDatabase();
      
      process.exit(0);
    };

    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT", () => shutdown("SIGINT"));

  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

// Start the server
startServer();


