import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../schema/index.js";

let db = null;
let connection = null;

/**
 * Initialize database connection
 * @param {string} connectionString - PostgreSQL connection string from DATABASE_URL
 * @returns {Object} Drizzle database instance
 */
export function initializeDatabase(connectionString) {
  if (!connectionString) {
    console.warn("⚠️  DATABASE_URL not provided - running without database persistence");
    return null;
  }

  try {
    // Create PostgreSQL connection
    connection = postgres(connectionString, {
      max: 10,
      idle_timeout: 20,
      connect_timeout: 10,
    });

    // Initialize Drizzle with schema
    db = drizzle(connection, { schema });

    console.log("✅ Database connected successfully");
    return db;
  } catch (error) {
    console.error("❌ Failed to connect to database:", error.message);
    return null;
  }
}

/**
 * Get database instance
 * @returns {Object|null} Drizzle database instance or null
 */
export function getDatabase() {
  return db;
}

/**
 * Close database connection
 */
export async function closeDatabase() {
  if (connection) {
    await connection.end();
    console.log("Database connection closed");
  }
}


