import "dotenv/config";
import { db } from "../server/db";
import { users, internships } from "../shared/schema";
import { eq } from "drizzle-orm";

async function seed() {
  const [existingCompany] = await db
    .select()
    .from(users)
    .where(eq(users.username, "techcorp"));

  let companyId = existingCompany?.id;

  if (!companyId) {
    const [company] = await db
      .insert(users)
      .values({
        username: "techcorp",
        password: "password",
        role: "company",
        name: "Tech Corp Admin",
        email: "admin@techcorp.com",
        companyName: "Tech Corp",
        companyDescription: "Leading tech innovator",
        skills: [],
        domain: null,
        location: null,
        expectedStipend: null,
        duration: null,
        experienceLevel: null,
      })
      .returning();

    companyId = company.id;
  }

  const existingInternships = await db
    .select()
    .from(internships)
    .where(eq(internships.companyId, companyId));

  if (existingInternships.length === 0) {
    await db.insert(internships).values([
      {
        companyId,
        title: "Frontend Developer Intern",
        description: "Work on React projects",
        domain: "Software Engineering",
        location: "Remote",
        stipend: 5000,
        duration: 3,
        publishDurationDays: 30,
        maxInterns: 3,
        experienceLevel: "beginner",
        skills: ["React", "JavaScript", "CSS"],
        isActive: true,
      },
      {
        companyId,
        title: "Backend Engineer Intern",
        description: "Node.js and Postgres",
        domain: "Software Engineering",
        location: "New York",
        stipend: 8000,
        duration: 6,
        publishDurationDays: 45,
        maxInterns: 2,
        experienceLevel: "intermediate",
        skills: ["Node.js", "PostgreSQL", "TypeScript"],
        isActive: true,
      },
    ]);
  }

  console.log("Database seeding complete.");
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Database seed failed:", err);
    process.exit(1);
  });
