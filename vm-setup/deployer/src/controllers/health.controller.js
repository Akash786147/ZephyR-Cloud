import { getDatabase } from "../config/database.js";
import { getDocker } from "../config/docker.js";
import { asyncHandler } from "../utils/helpers.js";

/**
 * Health Controller
 * Handles health check and status endpoints
 */
export class HealthController {
  /**
   * Health check endpoint
   * GET /health
   */
  health = asyncHandler(async (req, res) => {
    const db = getDatabase();
    const docker = getDocker();

    const health = {
      status: "ok",
      service: "zephyr-deployer",
      timestamp: new Date().toISOString(),
      database: db ? "connected" : "not_configured",
      docker: "connected",
    };

    // Test Docker connection
    try {
      await docker.ping();
    } catch (error) {
      health.docker = "error";
      health.status = "degraded";
    }

    // Test database connection
    if (db) {
      try {
        await db.execute("SELECT 1");
      } catch (error) {
        health.database = "error";
        health.status = "degraded";
      }
    }

    const statusCode = health.status === "ok" ? 200 : 503;
    res.status(statusCode).json(health);
  });

  /**
   * Get system stats
   * GET /stats
   */
  stats = asyncHandler(async (req, res) => {
    const docker = getDocker();

    // Get Docker info
    const dockerInfo = await docker.info();

    // Get container stats
    const containers = await docker.listContainers({ all: true });
    const appContainers = containers.filter((c) =>
      c.Names.some((n) => n.startsWith("/app-"))
    );

    res.json({
      success: true,
      stats: {
        containers: {
          total: containers.length,
          apps: appContainers.length,
          running: containers.filter((c) => c.State === "running").length,
        },
        docker: {
          version: dockerInfo.ServerVersion,
          images: dockerInfo.Images,
          memory: dockerInfo.MemTotal,
        },
      },
    });
  });
}


