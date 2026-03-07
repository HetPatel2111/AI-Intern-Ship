import "dotenv/config";
import { db } from "../server/db";
import { users } from "../shared/schema";
import { sql } from "drizzle-orm";

type StudentSeed = {
  username: string;
  password: string;
  name: string;
  email: string;
  skills: string[];
  domain: string;
  location: string;
  expectedStipend: number;
  duration: number;
  experienceLevel: "beginner" | "intermediate" | "advanced";
};

const students: StudentSeed[] = [
  {
    username: "rahul_dev",
    password: "123456789",
    name: "Rahul Joshi",
    email: "rahul.student1@gmail.com",
    skills: ["React", "TypeScript", "CSS"],
    domain: "Software Engineering",
    location: "Bengaluru",
    expectedStipend: 12000,
    duration: 6,
    experienceLevel: "beginner",
  },
  {
    username: "aisha_data",
    password: "123456789",
    name: "Aisha Khan",
    email: "aisha.student2@gmail.com",
    skills: ["Python", "SQL", "Pandas", "Power BI"],
    domain: "Data Science",
    location: "Mumbai",
    expectedStipend: 15000,
    duration: 6,
    experienceLevel: "intermediate",
  },
  {
    username: "vivek_backend",
    password: "123456789",
    name: "Vivek Patel",
    email: "vivek.student3@gmail.com",
    skills: ["Node.js", "Express", "PostgreSQL", "Docker"],
    domain: "Software Engineering",
    location: "Pune",
    expectedStipend: 14000,
    duration: 5,
    experienceLevel: "intermediate",
  },
];

async function addStudents() {
  for (const student of students) {
    const existing = await db
      .select()
      .from(users)
      .where(sql`lower(${users.email}) = ${student.email.toLowerCase()}`)
      .limit(1);

    if (existing.length > 0) {
      continue;
    }

    await db.insert(users).values({
      username: student.username,
      password: student.password,
      role: "student",
      name: student.name,
      email: student.email.toLowerCase(),
      skills: student.skills,
      domain: student.domain,
      location: student.location,
      expectedStipend: student.expectedStipend,
      duration: student.duration,
      experienceLevel: student.experienceLevel,
      companyName: null,
      companyDescription: null,
    });
  }

  console.log("Student accounts ensured (no applications created).");
  for (const student of students) {
    console.log(`- ${student.email} / ${student.password}`);
  }
}

addStudents()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Failed to add students:", error);
    process.exit(1);
  });
