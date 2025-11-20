import { eq } from "drizzle-orm";
import { getDatabase } from "../config/database.js";
import { users } from "../schema/index.js";

export class UserRepository {
  getDb() {
    const db = getDatabase();
    if (!db) {
      throw new Error("Database is not initialized");
    }
    return db;
  }

  async create(userData) {
    const db = this.getDb();

    const [user] = await db
      .insert(users)
      .values(userData)
      .returning();

    return user;
  }

  async findByEmail(email) {
    const db = this.getDb();

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    return user;
  }

  async findById(id) {
    const db = this.getDb();

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, id))
      .limit(1);

    return user;
  }
}


