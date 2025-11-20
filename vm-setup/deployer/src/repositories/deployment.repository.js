import { eq, desc, and } from "drizzle-orm";
import { getDatabase } from "../config/database.js";
import { deployments, deploymentLogs } from "../schema/index.js";

/**
 * Deployment Repository
 * Handles all database operations for deployments
 */
export class DeploymentRepository {
  getDb() {
    const db = getDatabase();
    if (!db) {
      throw new Error("Database is not initialized");
    }
    return db;
  }

  /**
   * Create a new deployment
   */
  async create(deploymentData) {
    const db = this.getDb();

    const [deployment] = await db
      .insert(deployments)
      .values({
        userId: deploymentData.userId,
        subdomain: deploymentData.subdomain,
        containerName: deploymentData.containerName,
        sourceType: deploymentData.sourceType || "image",
        repoUrl: deploymentData.repoUrl,
        branch: deploymentData.branch,
        image: deploymentData.image,
        host: deploymentData.host,
        internalPort: deploymentData.internalPort,
        env: deploymentData.env || {},
        status: "active",
        metadata: deploymentData.metadata || {},
      })
      .returning();

    return deployment;
  }

  /**
   * Update an existing deployment
   */
  async update(subdomain, updateData) {
    const db = this.getDb();

    const [deployment] = await db
      .update(deployments)
      .set({
        ...updateData,
        updatedAt: new Date(),
      })
      .where(eq(deployments.subdomain, subdomain))
      .returning();

    return deployment;
  }

  /**
   * Find deployment by subdomain
   */
  async findBySubdomain(subdomain) {
    const db = this.getDb();

    const [deployment] = await db
      .select()
      .from(deployments)
      .where(eq(deployments.subdomain, subdomain))
      .limit(1);

    return deployment;
  }

  /**
   * Find deployment by ID
   */
  async findById(id) {
    const db = this.getDb();

    const [deployment] = await db
      .select()
      .from(deployments)
      .where(eq(deployments.id, id))
      .limit(1);

    return deployment;
  }

  /**
   * Get all deployments (optionally filtered by user)
   */
  async findAll(options = {}) {
    const db = this.getDb();

    const { orderBy = "deployedAt", order = "desc", limit, offset, userId } = options;

    let query = db.select().from(deployments);

    if (userId) {
      query = query.where(eq(deployments.userId, userId));
    }

    if (order === "desc") {
      query = query.orderBy(desc(deployments[orderBy]));
    }

    if (limit) {
      query = query.limit(limit);
    }

    if (offset) {
      query = query.offset(offset);
    }

    const results = await query;
    return results.map(this.maskEnv);
  }

  /**
   * Delete a deployment
   */
  async delete(subdomain) {
    const db = this.getDb();

    const [deleted] = await db
      .delete(deployments)
      .where(eq(deployments.subdomain, subdomain))
      .returning();

    return deleted;
  }

  /**
   * Update deployment status
   */
  async updateStatus(subdomain, status) {
    return this.update(subdomain, { status });
  }

  /**
   * Log deployment action
   */
  async logAction(deploymentId, action, status, message, metadata = {}) {
    const db = this.getDb();

    const [log] = await db
      .insert(deploymentLogs)
      .values({
        deploymentId,
        action,
        status,
        message,
        metadata,
      })
      .returning();

    return log;
  }

  /**
   * Get logs for a deployment
   */
  async getLogs(deploymentId, limit = 50) {
    const db = this.getDb();

    return await db
      .select()
      .from(deploymentLogs)
      .where(eq(deploymentLogs.deploymentId, deploymentId))
      .orderBy(desc(deploymentLogs.createdAt))
      .limit(limit);
  }

  /**
   * Mask environment variables for public/list display
   */
  maskEnv(deployment) {
    if (!deployment.env) return deployment;
    
    const maskedEnv = {};
    for (const key of Object.keys(deployment.env)) {
      maskedEnv[key] = "******";
    }
    
    return {
      ...deployment,
      env: maskedEnv,
    };
  }
}
