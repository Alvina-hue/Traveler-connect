import { db } from "./server/db"; // adjust if your db.ts is elsewhere
import { destinations } from "@shared/schema";

async function test() {
  try {
    const result = await db.select().from(destinations).limit(1);
    console.log("✅ Database connected! Destinations:", result);
  } catch (error) {
    console.error("❌ Database connection failed:", error);
  } finally {
    process.exit(0); // exit after test
  }
}

test();
