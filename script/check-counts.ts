import "dotenv/config";
import { db } from "../server/db";
import { internships, users } from "../shared/schema";
import { eq, sql } from "drizzle-orm";

async function run() {
  const [companyCount] = await db
    .select({ count: sql<number>`count(*)` })
    .from(users)
    .where(eq(users.role, "company"));

  const [studentCount] = await db
    .select({ count: sql<number>`count(*)` })
    .from(users)
    .where(eq(users.role, "student"));

  const [internshipCount] = await db
    .select({ count: sql<number>`count(*)` })
    .from(internships);

  console.log(
    JSON.stringify(
      {
        companies: Number(companyCount.count),
        students: Number(studentCount.count),
        internships: Number(internshipCount.count),
      },
      null,
      2,
    ),
  );
}

run()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Count check failed:", error);
    process.exit(1);
  });
