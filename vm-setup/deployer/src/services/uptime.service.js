import { db } from "../config/database.js";
import { uptimeChecks, deployments } from "../schema/index.js";
import { eq, desc, sql, and, gte } from "drizzle-orm";

/**
 * Uptime Service
 * Handles uptime monitoring for deployments
 */
export class UptimeService {
    /**
     * Perform an uptime check on a deployment
     */
    async checkUptime(deploymentId, url) {
        const startTime = Date.now();
        let status = "down";
        let statusCode = null;
        let errorMessage = null;
        let responseTime = null;

        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

            const response = await fetch(url, {
                method: "GET",
                signal: controller.signal,
                headers: {
                    "User-Agent": "ZephyR-Uptime-Monitor/1.0"
                }
            });

            clearTimeout(timeoutId);
            responseTime = Date.now() - startTime;
            statusCode = response.status;

            // Consider 2xx and 3xx as "up"
            if (response.ok || (statusCode >= 200 && statusCode < 400)) {
                status = "up";
            } else {
                status = "down";
                errorMessage = `HTTP ${statusCode}`;
            }
        } catch (error) {
            responseTime = Date.now() - startTime;
            status = "error";
            errorMessage = error.name === "AbortError"
                ? "Request timeout"
                : error.message.substring(0, 500);
        }

        // Store the check result
        const [check] = await db.insert(uptimeChecks).values({
            deploymentId,
            status,
            statusCode,
            responseTime,
            errorMessage,
        }).returning();

        return check;
    }

    /**
     * Get uptime statistics for a deployment
     */
    async getUptimeStats(deploymentId, hours = 24) {
        const sinceTime = new Date(Date.now() - hours * 60 * 60 * 1000);

        // Get all checks in the time period
        const checks = await db
            .select()
            .from(uptimeChecks)
            .where(
                and(
                    eq(uptimeChecks.deploymentId, deploymentId),
                    gte(uptimeChecks.checkedAt, sinceTime)
                )
            )
            .orderBy(desc(uptimeChecks.checkedAt));

        if (checks.length === 0) {
            return {
                totalChecks: 0,
                upCount: 0,
                downCount: 0,
                uptimePercentage: 0,
                averageResponseTime: null,
                lastCheck: null,
                recentChecks: [],
            };
        }

        const upCount = checks.filter(c => c.status === "up").length;
        const downCount = checks.filter(c => c.status === "down" || c.status === "error").length;
        const uptimePercentage = (upCount / checks.length) * 100;

        const responseTimes = checks
            .filter(c => c.responseTime !== null)
            .map(c => c.responseTime);

        const averageResponseTime = responseTimes.length > 0
            ? Math.round(responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length)
            : null;

        return {
            totalChecks: checks.length,
            upCount,
            downCount,
            uptimePercentage: Math.round(uptimePercentage * 100) / 100,
            averageResponseTime,
            lastCheck: checks[0],
            recentChecks: checks.slice(0, 50), // Last 50 checks
        };
    }

    /**
     * Get the latest uptime status for a deployment
     */
    async getLatestStatus(deploymentId) {
        const [latest] = await db
            .select()
            .from(uptimeChecks)
            .where(eq(uptimeChecks.deploymentId, deploymentId))
            .orderBy(desc(uptimeChecks.checkedAt))
            .limit(1);

        return latest || null;
    }

    /**
     * Perform uptime checks for all active deployments
     */
    async checkAllDeployments() {
        const activeDeployments = await db
            .select()
            .from(deployments)
            .where(eq(deployments.status, "active"));

        const results = [];

        for (const deployment of activeDeployments) {
            try {
                // Use accessUrl if available, otherwise construct from host
                const url = deployment.metadata?.accessUrl || `http://${deployment.host}`;
                const result = await this.checkUptime(deployment.id, url);
                results.push({ deployment: deployment.subdomain, result });
            } catch (error) {
                console.error(`Failed to check uptime for ${deployment.subdomain}:`, error);
                results.push({
                    deployment: deployment.subdomain,
                    error: error.message
                });
            }
        }

        return results;
    }

    /**
     * Clean up old uptime check records (keep last 7 days)
     */
    async cleanupOldChecks(daysToKeep = 7) {
        const cutoffDate = new Date(Date.now() - daysToKeep * 24 * 60 * 60 * 1000);

        const result = await db
            .delete(uptimeChecks)
            .where(sql`${uptimeChecks.checkedAt} < ${cutoffDate}`);

        return result;
    }
}
