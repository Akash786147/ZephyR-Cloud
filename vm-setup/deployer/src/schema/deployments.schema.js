import { pgTable, serial, varchar, timestamp, jsonb, integer } from "drizzle-orm/pg-core";
import { users } from "./users.schema.js";

export const deployments = pgTable("deployments", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  subdomain: varchar("subdomain", { length: 255 }).notNull().unique(),
  containerName: varchar("container_name", { length: 255 }).notNull(),

  // Source configuration
  sourceType: varchar("source_type", { length: 50 }).notNull().default("image"), // 'image' or 'git'
  repoUrl: varchar("repo_url", { length: 500 }), // For git deployments
  branch: varchar("branch", { length: 255 }), // For git deployments
  image: varchar("image", { length: 500 }).notNull(), // Final docker image used

  // Build & Run scripts
  installCommand: varchar("install_command", { length: 500 }), // e.g., "npm install"
  startCommand: varchar("start_command", { length: 500 }), // e.g., "npm run dev"

  host: varchar("host", { length: 255 }).notNull(),
  internalPort: integer("internal_port").notNull(),
  status: varchar("status", { length: 50 }).notNull().default("active"),
  env: jsonb("env"),
  metadata: jsonb("metadata"),
  deployedAt: timestamp("deployed_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * Deployment logs table - audit trail for deployment operations
 */
export const deploymentLogs = pgTable("deployment_logs", {
  id: serial("id").primaryKey(),
  deploymentId: integer("deployment_id").references(() => deployments.id, { onDelete: "cascade" }),
  action: varchar("action", { length: 50 }).notNull(), // deploy, start, stop, delete, redeploy, build
  status: varchar("status", { length: 50 }).notNull(), // success, failed, in_progress
  message: varchar("message", { length: 500 }),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * Container metrics table (optional) - for tracking resource usage
 */
export const containerMetrics = pgTable("container_metrics", {
  id: serial("id").primaryKey(),
  deploymentId: integer("deployment_id").references(() => deployments.id, { onDelete: "cascade" }),
  cpuUsage: varchar("cpu_usage", { length: 50 }),
  memoryUsage: varchar("memory_usage", { length: 50 }),
  networkIn: varchar("network_in", { length: 50 }),
  networkOut: varchar("network_out", { length: 50 }),
  recordedAt: timestamp("recorded_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * Uptime checks table - for monitoring website uptime
 */
export const uptimeChecks = pgTable("uptime_checks", {
  id: serial("id").primaryKey(),
  deploymentId: integer("deployment_id").references(() => deployments.id, { onDelete: "cascade" }).notNull(),
  status: varchar("status", { length: 20 }).notNull(), // 'up', 'down', 'error'
  statusCode: integer("status_code"), // HTTP status code
  responseTime: integer("response_time"), // Response time in milliseconds
  errorMessage: varchar("error_message", { length: 500 }),
  checkedAt: timestamp("checked_at", { withTimezone: true }).notNull().defaultNow(),
});
